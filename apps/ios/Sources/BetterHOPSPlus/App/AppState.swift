import Foundation
import Observation

@MainActor
@Observable
final class AppState {
    var user: UserProfile?
    var isAuthenticated: Bool { user != nil }

    var dashboard: TodayDashboard?
    var myTurns: [MyTurn] = []
    var calendarEntries: [OpsCalendarEntry] = []
    var coverGaps: [CoverGap] = []

    var isLoadingHome = false
    var isLoadingRoster = false
    var isLoadingCalendar = false
    var isLoadingGaps = false

    var lastError: String?
    var usingOfflineData = false
    var lastSnapshotAt: Date?

    private let api = APIClient.shared
    private let snapshots = OfflineSnapshotStore.shared

    func restoreSession() async {
        do {
            user = try await api.fetchMe()
            lastError = nil
        } catch {
            user = nil
        }
    }

    func login(username: String, password: String) async throws {
        user = try await api.login(username: username, password: password)
        lastError = nil
        await refreshAll()
    }

    func logout() async {
        await api.logout()
        user = nil
        dashboard = nil
        myTurns = []
        calendarEntries = []
        coverGaps = []
    }

    func refreshAll() async {
        async let home: Void = refreshHome()
        async let roster: Void = refreshRoster()
        async let cal: Void = refreshCalendar()
        async let gaps: Void = refreshGaps()
        _ = await (home, roster, cal, gaps)
    }

    func refreshHome() async {
        guard isAuthenticated else { return }
        isLoadingHome = true
        defer { isLoadingHome = false }
        do {
            dashboard = try await api.fetchDashboard()
            usingOfflineData = false
            lastSnapshotAt = await snapshots.savedAt(resource: .dashboard)
            lastError = nil
        } catch {
            await loadOfflineFlags(for: .dashboard)
            lastError = error.localizedDescription
        }
    }

    func refreshRoster() async {
        guard isAuthenticated else { return }
        isLoadingRoster = true
        defer { isLoadingRoster = false }
        do {
            myTurns = try await api.fetchMyRoster()
            usingOfflineData = false
            lastSnapshotAt = await snapshots.savedAt(resource: .rosterMe)
            lastError = nil
        } catch {
            if let cached: ListEnvelope<MyTurn> = await snapshots.load(
                ListEnvelope<MyTurn>.self,
                resource: .rosterMe
            ) {
                myTurns = cached.items
                usingOfflineData = true
                lastSnapshotAt = await snapshots.savedAt(resource: .rosterMe)
            }
            lastError = error.localizedDescription
        }
    }

    func refreshCalendar() async {
        guard isAuthenticated else { return }
        isLoadingCalendar = true
        defer { isLoadingCalendar = false }
        let calendar = Calendar.current
        let start = calendar.date(byAdding: .month, value: -1, to: Date()) ?? Date()
        let end = calendar.date(byAdding: .month, value: 2, to: Date()) ?? Date()
        do {
            calendarEntries = try await api.fetchCalendar(from: start, to: end)
            usingOfflineData = false
            lastSnapshotAt = await snapshots.savedAt(resource: .calendar)
            lastError = nil
        } catch {
            if let cached: ListEnvelope<OpsCalendarEntry> = await snapshots.load(
                ListEnvelope<OpsCalendarEntry>.self,
                resource: .calendar
            ) {
                calendarEntries = cached.items
                usingOfflineData = true
                lastSnapshotAt = await snapshots.savedAt(resource: .calendar)
            }
            lastError = error.localizedDescription
        }
    }

    func refreshGaps() async {
        guard isAuthenticated else { return }
        isLoadingGaps = true
        defer { isLoadingGaps = false }
        do {
            coverGaps = try await api.fetchCoverGaps()
            lastError = nil
        } catch {
            if let cached: ListEnvelope<CoverGap> = await snapshots.load(
                ListEnvelope<CoverGap>.self,
                resource: .gaps
            ) {
                coverGaps = cached.items
                usingOfflineData = true
            }
            lastError = error.localizedDescription
        }
    }

    private func loadOfflineFlags(for resource: SnapshotResource) async {
        if let cached: TodayDashboard = await snapshots.load(TodayDashboard.self, resource: resource) {
            dashboard = cached
            usingOfflineData = true
            lastSnapshotAt = await snapshots.savedAt(resource: resource)
        }
    }
}