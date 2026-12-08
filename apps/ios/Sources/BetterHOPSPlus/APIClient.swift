import Foundation

actor APIClient {
    static let baseURL = URL(string: ProcessInfo.processInfo.environment["BH_API_BASE"] ?? "https://bh.adenmgb.com")!
    private let session: URLSession
    private let cache: URLCache

    init() {
        let caches = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first!
        cache = URLCache(memoryCapacity: 4_194_304, diskCapacity: 32_777_216, directory: caches)
        let config = URLSessionConfiguration.default
        config.urlCache = cache
        config.requestCachePolicy = .returnCacheDataElseLoad
        session = URLSession(configuration: config)
    }

    func get<T: Decodable>(_ path: String) async throws -> T {
        var request = URLRequest(url: Self.baseURL.appending(path: path))
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        let (data, response) = try await session.data(for: request)
        guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
            throw URLError(.badServerResponse)
        }
        let envelope = try JSONDecoder().decode(ApiEnvelope<T>.self, from: data)
        return envelope.data
    }

    func persistSnapshot(_ data: Data, name: String) throws {
        let url = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("\(name).json")
        try data.write(to: url, options: .atomic)
    }

    func loadSnapshot(name: String) -> Data? {
        let url = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("\(name).json")
        return try? Data(contentsOf: url)
    }
}