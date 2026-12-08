import Foundation

struct ApiEnvelope<T: Codable & Sendable>: Codable, Sendable {
    var data: T
    var syncMeta: [String: String]?
}

struct UserProfile: Codable, Sendable, Equatable {
    var id: String
    var displayName: String
    var department: String?
}

struct ServiceDay: Codable, Sendable, Identifiable, Equatable {
    var id: String
    var date: String
    var label: String
    var serviceCode: String
    var serviceName: String
    var emphasis: String?
    var departTime: String?
    var routeSummary: String?
}

struct MyTurn: Codable, Sendable, Identifiable, Equatable {
    var id: String
    var date: String
    var role: String
    var roleLabel: String
    var period: String?
    var status: String?
    var startsAt: String?
    var endsAt: String?
}

struct CoverGap: Codable, Sendable, Identifiable, Equatable {
    var id: String
    var date: String
    var role: String
    var roleLabel: String
    var serviceName: String
    var urgency: String?
    var summary: String?
}

struct OpsCalendarEntry: Codable, Sendable, Identifiable, Equatable {
    var id: String
    var date: String
    var title: String
    var kind: String?
    var emphasis: String?
    var description: String?
}

/// Matches BFF `DashboardSummary` (`GET /api/services/today`).
struct TodayDashboard: Codable, Sendable, Equatable {
    var todayServices: [ServiceDay]
    var nextTurn: MyTurn?
    var gapCount: Int
}

struct LoginRequest: Codable, Sendable {
    var username: String
    var password: String
}