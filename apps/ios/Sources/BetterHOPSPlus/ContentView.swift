import SwiftUI

struct ContentView: View {
    @EnvironmentObject var store: AppStore

    var body: some View {
        TabView {
            HomeTab()
                .tabItem { Label("Home", systemImage: "house.fill") }
            RosterTab()
                .tabItem { Label("Roster", systemImage: "list.bullet.rectangle") }
            CalendarTab()
                .tabItem { Label("Calendar", systemImage: "calendar") }
            GapsTab()
                .tabItem { Label("Gaps", systemImage: "person.2.fill") }
        }
        .tint(Color(red: 0.83, green: 0.66, blue: 0.33))
        .overlay(alignment: .top) {
            if store.offline {
                Text("Offline — showing last fetch")
                    .font(.caption)
                    .padding(6)
                    .background(.ultraThinMaterial)
                    .cornerRadius(8)
                    .padding(.top, 8)
            }
        }
    }
}

struct HomeTab: View {
    @EnvironmentObject var store: AppStore
    var body: some View {
        NavigationStack {
            List(store.dashboard?.todayServices ?? [], id: \.id) { svc in
                VStack(alignment: .leading) {
                    Text(svc.serviceName).font(.headline)
                    Text(svc.routeSummary ?? svc.date).font(.subheadline).foregroundStyle(.secondary)
                }
            }
            .navigationTitle("Today")
            .refreshable { await store.refresh() }
        }
    }
}

struct RosterTab: View {
    @EnvironmentObject var store: AppStore
    var body: some View {
        NavigationStack {
            List(store.roster, id: \.id) { turn in
                VStack(alignment: .leading) {
                    Text(turn.roleLabel)
                    Text(turn.date).font(.caption).foregroundStyle(.secondary)
                }
            }
            .navigationTitle("My roster")
            .refreshable { await store.refresh() }
        }
    }
}

struct CalendarTab: View {
    @EnvironmentObject var store: AppStore
    var body: some View {
        NavigationStack {
            List(store.calendar, id: \.id) { entry in
                VStack(alignment: .leading) {
                    Text(entry.title)
                    Text(entry.date).font(.caption).foregroundStyle(.secondary)
                }
            }
            .navigationTitle("Calendar")
            .refreshable { await store.refresh() }
        }
    }
}

struct GapsTab: View {
    @EnvironmentObject var store: AppStore
    var body: some View {
        NavigationStack {
            List(store.gaps, id: \.id) { gap in
                VStack(alignment: .leading) {
                    Text(gap.serviceName)
                    Text(gap.summary).font(.caption)
                }
            }
            .navigationTitle("Cover gaps")
            .refreshable { await store.refresh() }
        }
    }
}