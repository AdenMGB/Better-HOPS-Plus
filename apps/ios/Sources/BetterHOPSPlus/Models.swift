import Foundation

struct ServiceDay: Codable, Identifiable {
    let id: String
    let date: String
    let serviceName: String
    let routeSummary: String?
    let departTime: String?
}

struct MyTurn: Codable, Identifiable {
    let id: String
    let date: String
    let roleLabel: String
}

struct CoverGap: Codable, Identifiable {
    let id: String
    let serviceName: String
    let summary: String
}

struct CalendarEntry: Codable, Identifiable {
    let id: String
    let date: String
    let title: String
}

struct DashboardSummary: Codable {
    let todayServices: [ServiceDay]
    let gapCount: Int
}

struct ApiEnvelope<T: Codable>: Codable {
    let data: T
}