import Foundation

enum APIEnvironment: String, Sendable {
    case production
    case development
}

struct APIConfiguration: Sendable {
    var environment: APIEnvironment
    var productionBaseURL: URL
    var developmentBaseURL: URL

    static let shared = APIConfiguration(
        environment: APIConfiguration.detectEnvironment(),
        productionBaseURL: URL(string: "https://bh.adenmgb.com/api")!,
        developmentBaseURL: URL(string: "http://127.0.0.1:8787/api")!
    )

    var baseURL: URL {
        switch environment {
        case .production:
            productionBaseURL
        case .development:
            developmentBaseURL
        }
    }

    private static func detectEnvironment() -> APIEnvironment {
        #if DEBUG
        if ProcessInfo.processInfo.environment["BHP_API_ENV"] == "production" {
            return .production
        }
        return .development
        #else
        return .production
        #endif
    }
}