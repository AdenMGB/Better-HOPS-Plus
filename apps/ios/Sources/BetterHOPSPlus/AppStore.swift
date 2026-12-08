import Foundation

@MainActor
final class AppStore: ObservableObject {
    @Published var dashboard: DashboardSummary?
    @Published var roster: [MyTurn] = []
    @Published var calendar: [CalendarEntry] = []
    @Published var gaps: [CoverGap] = []
    @Published var offline = false

    private let api = APIClient()

    func loadCached() async {
        if let data = await api.loadSnapshot(name: "dashboard"),
           let summary = try? JSONDecoder().decode(DashboardSummary.self, from: data) {
            dashboard = summary
            offline = true
        }
        if let data = await api.loadSnapshot(name: "roster"),
           let turns = try? JSONDecoder().decode([MyTurn].self, from: data) {
            roster = turns
        }
        if let data = await api.loadSnapshot(name: "calendar"),
           let entries = try? JSONDecoder().decode([CalendarEntry].self, from: data) {
            calendar = entries
        }
        if let data = await api.loadSnapshot(name: "gaps"),
           let items = try? JSONDecoder().decode([CoverGap].self, from: data) {
            gaps = items
        }
    }

    func refresh() async {
        offline = false
        do {
            let dash: DashboardSummary = try await api.get("/api/services/today")
            dashboard = dash
            let encoded = try JSONEncoder().encode(dash)
            try await api.persistSnapshot(encoded, name: "dashboard")

            roster = try await api.get("/api/roster/me")
            try await api.persistSnapshot(try JSONEncoder().encode(roster), name: "roster")

            let from = ISO8601DateFormatter().string(from: Date()).prefix(10)
            calendar = try await api.get("/api/calendar?from=\(from)&to=2027-01-01")
            try await api.persistSnapshot(try JSONEncoder().encode(calendar), name: "calendar")

            gaps = try await api.get("/api/roster/gaps")
            try await api.persistSnapshot(try JSONEncoder().encode(gaps), name: "gaps")
        } catch {
            offline = true
            await loadCached()
        }
    }
}