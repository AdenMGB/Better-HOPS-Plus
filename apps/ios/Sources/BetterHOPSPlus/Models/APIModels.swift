import Foundation

/// Normalized BFF types (aligned with `packages/shared` contract).
struct UserProfile: Codable, Sendable, Equatable {
    var id: String
    var displayName: String
    var email: String?
}

struct ServiceDay: Codable, Sendable, Identifiable, Equatable {
    var id: String
    var date: String
    var title: String
    var serviceType: String?
    var departures: [String]?
}

struct MyTurn: Codable, Sendable, Identifiable, Equatable {
    var id: String
    var date: String
    var role: String
    var serviceName: String?
    var period: String?
    var status: String?
    var startTime: String?
}

struct CoverGap: Codable, Sendable, Identifiable, Equatable {
    var id: String
    var date: String
    var role: String
    var serviceName: String?
    var urgency: String?
    var note: String?
}

struct OpsCalendarEntry: Codable, Sendable, Identifiable, Equatable {
    var id: String
    var date: String
    var title: String
    var category: String?
    var allDay: Bool?
}

struct TodayDashboard: Codable, Sendable, Equatable {
    var servicesToday: [ServiceDay]
    var myNextTurn: MyTurn?
    var openGapsCount: Int
    var updatedAt: String?
    var syncMeta: SyncMeta?
}

struct SyncMeta: Codable, Sendable, Equatable {
    var etag: String?
    var updatedAt: String?
}

struct ListEnvelope<T: Codable & Sendable>: Codable, Sendable {
    var items: [T]
    var syncMeta: SyncMeta?
}

struct LoginRequest: Codable, Sendable {
    var username: String
    var password: String
}

struct LoginResponse: Codable, Sendable {
    var ok: Bool
    var user: UserProfile?
}