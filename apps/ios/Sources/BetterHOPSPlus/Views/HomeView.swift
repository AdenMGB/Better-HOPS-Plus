import SwiftUI

struct HomeView: View {
    @Bindable var state: AppState

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    OfflineBanner(isOffline: state.usingOfflineData, snapshotAt: state.lastSnapshotAt)

                    if state.isLoadingHome && state.dashboard == nil {
                        ProgressView("Loading dashboard…")
                    }

                    if let dashboard = state.dashboard {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("Today's services")
                                .font(.headline)
                                .foregroundStyle(SteamRangerTheme.gold)
                            if dashboard.servicesToday.isEmpty {
                                Text("No services scheduled today.")
                                    .foregroundStyle(SteamRangerTheme.textSecondary)
                            } else {
                                ForEach(dashboard.servicesToday) { service in
                                    VStack(alignment: .leading, spacing: 4) {
                                        Text(service.title)
                                            .fontWeight(.semibold)
                                        Text(service.date)
                                            .font(.caption)
                                            .foregroundStyle(SteamRangerTheme.textSecondary)
                                    }
                                    .srCard()
                                }
                            }
                        }

                        if let next = dashboard.myNextTurn {
                            VStack(alignment: .leading, spacing: 6) {
                                Text("My next turn")
                                    .font(.headline)
                                    .foregroundStyle(SteamRangerTheme.gold)
                                TurnRow(turn: next)
                            }
                        }

                        HStack {
                            Label("\(dashboard.openGapsCount) gaps need cover", systemImage: "exclamationmark.triangle.fill")
                                .foregroundStyle(SteamRangerTheme.vacant)
                            Spacer()
                        }
                        .srCard()
                    } else if !state.isLoadingHome {
                        Text("Pull to refresh when online.")
                            .foregroundStyle(SteamRangerTheme.textSecondary)
                    }
                }
                .padding()
            }
            .background(SteamRangerTheme.background)
            .navigationTitle("Home")
            .refreshable { await state.refreshHome() }
            .task { await state.refreshHome() }
        }
    }
}