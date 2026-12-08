import Foundation

enum APIError: LocalizedError, Sendable {
    case invalidURL
    case httpStatus(Int, String?)
    case decoding(Error)
    case transport(Error)
    case unauthorized

    var errorDescription: String? {
        switch self {
        case .invalidURL:
            "Invalid API URL."
        case let .httpStatus(code, body):
            "Server returned \(code)\(body.map { ": \($0)" } ?? "")."
        case let .decoding(error):
            "Could not read server response: \(error.localizedDescription)"
        case let .transport(error):
            error.localizedDescription
        case .unauthorized:
            "Session expired. Sign in again."
        }
    }
}

enum APIFetchSource: Sendable {
    case network
    case offlineSnapshot
}

/// HTTP client for the Better HOPS Plus BFF (`/api/*`).
final class APIClient: Sendable {
    static let shared = APIClient()

    private let configuration: APIConfiguration
    private let session: URLSession
    private let snapshots = OfflineSnapshotStore.shared
    private let decoder: JSONDecoder = {
        let d = JSONDecoder()
        d.keyDecodingStrategy = .convertFromSnakeCase
        return d
    }()
    private let encoder: JSONEncoder = {
        let e = JSONEncoder()
        e.keyEncodingStrategy = .convertToSnakeCase
        return e
    }()

    init(configuration: APIConfiguration = .shared) {
        self.configuration = configuration

        let cacheDir = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first!
            .appendingPathComponent("BetterHOPSPlus/urlcache", isDirectory: true)
        try? FileManager.default.createDirectory(at: cacheDir, withIntermediateDirectories: true)

        let cache = URLCache(
            memoryCapacity: 4 * 1024 * 1024,
            diskCapacity: 32 * 1024 * 1024,
            directory: cacheDir
        )

        let config = URLSessionConfiguration.default
        config.urlCache = cache
        config.requestCachePolicy = .returnCacheDataElseLoad
        config.httpCookieAcceptPolicy = .always
        config.httpShouldSetCookies = true
        config.httpCookieStorage = HTTPCookieStorage.shared

        session = URLSession(configuration: config)
    }

    func login(username: String, password: String) async throws -> UserProfile {
        let body = LoginRequest(username: username, password: password)
        let envelope: ApiEnvelope<UserProfile> = try await post("auth/login", body: body)
        return envelope.data
    }

    func logout() async {
        _ = try? await postVoid("auth/logout", body: EmptyBody())
    }

    func fetchMe() async throws -> UserProfile {
        let envelope: ApiEnvelope<UserProfile> = try await getEnvelope("me")
        return envelope.data
    }

    func fetchDashboard(allowCacheFallback: Bool = true) async throws -> (TodayDashboard, APIFetchSource) {
        try await fetchWithSnapshot(
            path: "services/today",
            resource: .dashboard,
            allowCacheFallback: allowCacheFallback
        )
    }

    func fetchMyRoster(allowCacheFallback: Bool = true) async throws -> ([MyTurn], APIFetchSource) {
        try await fetchWithSnapshot(
            path: "roster/me",
            resource: .rosterMe,
            allowCacheFallback: allowCacheFallback
        )
    }

    func fetchCalendar(from: Date, to: Date, allowCacheFallback: Bool = true) async throws -> ([OpsCalendarEntry], APIFetchSource) {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [.withFullDate]
        let query = [
            URLQueryItem(name: "from", value: formatter.string(from: from)),
            URLQueryItem(name: "to", value: formatter.string(from: to)),
        ]
        return try await fetchWithSnapshot(
            path: "calendar",
            query: query,
            resource: .calendar,
            allowCacheFallback: allowCacheFallback
        )
    }

    func fetchCoverGaps(allowCacheFallback: Bool = true) async throws -> ([CoverGap], APIFetchSource) {
        try await fetchWithSnapshot(
            path: "roster/gaps",
            resource: .gaps,
            allowCacheFallback: allowCacheFallback
        )
    }

    // MARK: - Core request helpers

    private struct EmptyBody: Encodable {}

    private func fetchWithSnapshot<T: Codable & Sendable>(
        path: String,
        query: [URLQueryItem] = [],
        resource: SnapshotResource,
        allowCacheFallback: Bool
    ) async throws -> (T, APIFetchSource) {
        do {
            let envelope: ApiEnvelope<T> = try await getEnvelope(path, query: query)
            await snapshots.save(envelope.data, resource: resource)
            return (envelope.data, .network)
        } catch {
            if allowCacheFallback, let cached: T = await snapshots.load(T.self, resource: resource) {
                return (cached, .offlineSnapshot)
            }
            throw error
        }
    }

    private func getEnvelope<T: Decodable>(
        _ path: String,
        query: [URLQueryItem] = []
    ) async throws -> ApiEnvelope<T> {
        let request = try makeRequest(path: path, method: "GET", query: query)
        return try await perform(request)
    }

    private func post<T: Decodable, B: Encodable>(
        _ path: String,
        body: B
    ) async throws -> T {
        var request = try makeRequest(path: path, method: "POST")
        request.httpBody = try encoder.encode(body)
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        return try await perform(request)
    }

    private func postVoid<B: Encodable>(_ path: String, body: B) async throws {
        var request = try makeRequest(path: path, method: "POST")
        request.httpBody = try encoder.encode(body)
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        let (_, response) = try await session.data(for: request)
        guard let http = response as? HTTPURLResponse, (200 ..< 300).contains(http.statusCode) else {
            throw APIError.httpStatus((response as? HTTPURLResponse)?.statusCode ?? -1, nil)
        }
    }

    private func makeRequest(
        path: String,
        method: String,
        query: [URLQueryItem] = []
    ) throws -> URLRequest {
        guard var components = URLComponents(
            url: configuration.baseURL.appendingPathComponent(path),
            resolvingAgainstBaseURL: false
        ) else {
            throw APIError.invalidURL
        }
        if !query.isEmpty {
            components.queryItems = query
        }
        guard let url = components.url else { throw APIError.invalidURL }
        var request = URLRequest(url: url)
        request.httpMethod = method
        request.cachePolicy = .useProtocolCachePolicy
        return request
    }

    private func perform<T: Decodable>(_ request: URLRequest) async throws -> T {
        let data: Data
        let response: URLResponse
        do {
            (data, response) = try await session.data(for: request)
        } catch {
            throw APIError.transport(error)
        }

        guard let http = response as? HTTPURLResponse else {
            throw APIError.httpStatus(-1, nil)
        }

        if http.statusCode == 401 {
            throw APIError.unauthorized
        }

        guard (200 ..< 300).contains(http.statusCode) else {
            let snippet = String(data: data.prefix(200), encoding: .utf8)
            throw APIError.httpStatus(http.statusCode, snippet)
        }

        do {
            return try decoder.decode(T.self, from: data)
        } catch {
            throw APIError.decoding(error)
        }
    }
}