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
        usingOfflineData = false
        lastSnapshotAt = nil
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
            let (value, source) = try await api.fetchDashboard()
            dashboard = value
            applyFetchSource(source, resource: .dashboard)
            lastError = nil
        } catch {
            await loadDashboardFromSnapshotIfNeeded()
            lastError = error.localizedDescription
        }
    }

    func refreshRoster() async {
        guard isAuthenticated else { return }
        isLoadingRoster = true
        defer { isLoadingRoster = false }
        do {
            let (items, source) = try await api.fetchMyRoster()
            myTurns = items
            applyFetchSource(source, resource: .rosterMe)
            lastError = nil
        } catch {
            await loadRosterFromSnapshotIfNeeded()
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
            let (items, source) = try await api.fetchCalendar(from: start, to: end)
            calendarEntries = items.sorted { $0.date < $1.date }
            applyFetchSource(source, resource: .calendar)
            lastError = nil
        } catch {
            await loadCalendarFromSnapshotIfNeeded()
            lastError = error.localizedDescription
        }
    }

    func refreshGaps() async {
        guard isAuthenticated else { return }
        isLoadingGaps = true
        defer { isLoadingGaps = false }
        do {
            let (items, source) = try await api.fetchCoverGaps()
            coverGaps = items
            applyFetchSource(source, resource: .gaps)
            lastError = nil
        } catch {
            await loadGapsFromSnapshotIfNeeded()
            lastError = error.localizedDescription
        }
    }

    private func applyFetchSource(_ source: APIFetchSource, resource: SnapshotResource) async {
        usingOfflineData = source == .offlineSnapshot
        lastSnapshotAt = await snapshots.savedAt(resource: resource)
    }

    private func loadDashboardFromSnapshotIfNeeded() async {
        if let cached: TodayDashboard = await snapshots.load(TodayDashboard.self, resource: .dashboard) {
            dashboard = cached
            usingOfflineData = true
            lastSnapshotAt = await snapshots.savedAt(resource: .dashboard)
        }
    }

    private func loadRosterFromSnapshotIfNeeded() async {
        if let cached: [MyTurn] = await snapshots.load([MyTurn].self, resource: .rosterMe) {
            myTurns = cached
            usingOfflineData = true
            lastSnapshotAt = await snapshots.savedAt(resource: .rosterMe)
        }
    }

    private func loadCalendarFromSnapshotIfNeeded() async {
        if let cached: [OpsCalendarEntry] = await snapshots.load([OpsCalendarEntry].self, resource: .calendar) {
            calendarEntries = cached.sorted { $0.date < $1.date }
            usingOfflineData = true
            lastSnapshotAt = await snapshots.savedAt(resource: .calendar)
        }
    }

    private func loadGapsFromSnapshotIfNeeded() async {
        if let cached: [CoverGap] = await snapshots.load([CoverGap].self, resource: .gaps) {
            coverGaps = cached
            usingOfflineData = true
            lastSnapshotAt = await snapshots.savedAt(resource: .gaps)
        }
    }
}