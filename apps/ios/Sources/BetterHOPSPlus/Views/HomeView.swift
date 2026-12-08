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
                            .tint(SteamRangerTheme.gold)
                            .foregroundStyle(SteamRangerTheme.textSecondary)
                    }

                    if let dashboard = state.dashboard {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("Today's services")
                                .font(.headline)
                                .foregroundStyle(SteamRangerTheme.gold)
                            if dashboard.todayServices.isEmpty {
                                SREmptyState(message: "No services scheduled today.")
                            } else {
                                ForEach(dashboard.todayServices) { service in
                                    VStack(alignment: .leading, spacing: 4) {
                                        if service.emphasis == "cockle-train" {
                                            Text("Cockle Train")
                                                .font(.caption2.weight(.bold))
                                                .foregroundStyle(SteamRangerTheme.gold)
                                        }
                                        Text(service.label)
                                            .fontWeight(.semibold)
                                            .foregroundStyle(SteamRangerTheme.textPrimary)
                                        Text(service.date)
                                            .font(.caption)
                                            .foregroundStyle(SteamRangerTheme.textSecondary)
                                    }
                                    .srCard()
                                }
                            }
                        }

                        if let next = dashboard.nextTurn {
                            VStack(alignment: .leading, spacing: 6) {
                                Text("My next turn")
                                    .font(.headline)
                                    .foregroundStyle(SteamRangerTheme.gold)
                                TurnRow(turn: next)
                            }
                        }

                        HStack {
                            Label("\(dashboard.gapCount) gaps need cover", systemImage: "exclamationmark.triangle.fill")
                                .foregroundStyle(SteamRangerTheme.vacant)
                            Spacer()
                        }
                        .srCard()
                    } else if !state.isLoadingHome {
                        SREmptyState(message: "Pull to refresh when online.")
                    }
                }
                .padding()
            }
            .srScreenBackground()
            .navigationTitle("Home")
            .refreshable { await state.refreshHome() }
            .task { await state.refreshHome() }
        }
    }
}