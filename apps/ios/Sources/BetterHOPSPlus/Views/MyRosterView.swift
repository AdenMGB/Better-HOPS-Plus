import SwiftUI

struct TurnRow: View {
    let turn: MyTurn

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack {
                Text(turn.role)
                    .fontWeight(.semibold)
                Spacer()
                if let status = turn.status {
                    Text(status)
                        .font(.caption.weight(.semibold))
                        .padding(.horizontal, 8)
                        .padding(.vertical, 4)
                        .background(SteamRangerTheme.covered.opacity(0.2))
                        .clipShape(Capsule())
                }
            }
            if let service = turn.serviceName {
                Text(service)
                    .foregroundStyle(SteamRangerTheme.textSecondary)
            }
            HStack {
                Text(turn.date)
                if let start = turn.startTime {
                    Text("· \(start)")
                }
            }
            .font(.caption)
            .foregroundStyle(SteamRangerTheme.textSecondary)
        }
        .foregroundStyle(SteamRangerTheme.textPrimary)
        .srCard()
    }
}

struct MyRosterView: View {
    @Bindable var state: AppState

    var body: some View {
        NavigationStack {
            List {
                Section {
                    OfflineBanner(isOffline: state.usingOfflineData, snapshotAt: state.lastSnapshotAt)
                }
                .listRowBackground(Color.clear)
                .listRowInsets(EdgeInsets())

                if state.myTurns.isEmpty {
                    if state.isLoadingRoster {
                        ProgressView("Loading roster…")
                    } else {
                        Text("No upcoming turns.")
                            .foregroundStyle(SteamRangerTheme.textSecondary)
                    }
                } else {
                    ForEach(state.myTurns) { turn in
                        TurnRow(turn: turn)
                            .listRowBackground(SteamRangerTheme.background)
                    }
                }
            }
            .scrollContentBackground(.hidden)
            .background(SteamRangerTheme.background)
            .navigationTitle("My Roster")
            .refreshable { await state.refreshRoster() }
            .task { await state.refreshRoster() }
        }
    }
}