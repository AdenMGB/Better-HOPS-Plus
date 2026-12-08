import SwiftUI

struct CoverGapsView: View {
    @Bindable var state: AppState

    var body: some View {
        NavigationStack {
            List {
                Section {
                    OfflineBanner(isOffline: state.usingOfflineData, snapshotAt: state.lastSnapshotAt)
                }
                .listRowBackground(Color.clear)
                .listRowInsets(EdgeInsets())

                if state.isLoadingGaps && state.coverGaps.isEmpty {
                    ProgressView("Loading gaps…")
                        .tint(SteamRangerTheme.gold)
                } else if state.coverGaps.isEmpty {
                    SREmptyState(message: "No cover gaps right now.")
                } else {
                    ForEach(state.coverGaps) { gap in
                        VStack(alignment: .leading, spacing: 6) {
                            HStack {
                                Text(gap.roleLabel)
                                    .fontWeight(.semibold)
                                Spacer()
                                if let urgency = gap.urgency {
                                    Text(urgency)
                                        .font(.caption.weight(.bold))
                                        .foregroundStyle(urgencyColor(urgency))
                                }
                            }
                            Text(gap.serviceName)
                                .foregroundStyle(SteamRangerTheme.textSecondary)
                            Text(gap.date)
                                .font(.caption)
                            if let summary = gap.summary, !summary.isEmpty {
                                Text(summary)
                                    .font(.caption)
                                    .foregroundStyle(SteamRangerTheme.textMuted)
                            }
                        }
                        .foregroundStyle(SteamRangerTheme.textPrimary)
                        .srCard()
                        .listRowBackground(SteamRangerTheme.background)
                        .listRowSeparator(.hidden)
                    }
                }
            }
            .srListChrome()
            .navigationTitle("Cover Gaps")
            .refreshable { await state.refreshGaps() }
            .task { await state.refreshGaps() }
        }
    }

    private func urgencyColor(_ urgency: String) -> Color {
        switch urgency {
        case "critical": .red
        case "short-notice": SteamRangerTheme.vacant
        default: SteamRangerTheme.textSecondary
        }
    }
}