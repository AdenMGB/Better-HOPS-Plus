import SwiftUI

struct CoverGapsView: View {
    @Bindable var state: AppState

    var body: some View {
        NavigationStack {
            List {
                if state.coverGaps.isEmpty {
                    if state.isLoadingGaps {
                        ProgressView("Loading gaps…")
                    } else {
                        Text("No cover gaps right now.")
                            .foregroundStyle(SteamRangerTheme.textSecondary)
                    }
                } else {
                    ForEach(state.coverGaps) { gap in
                        VStack(alignment: .leading, spacing: 6) {
                            HStack {
                                Text(gap.role)
                                    .fontWeight(.semibold)
                                Spacer()
                                if let urgency = gap.urgency {
                                    Text(urgency)
                                        .font(.caption.weight(.bold))
                                        .foregroundStyle(SteamRangerTheme.vacant)
                                }
                            }
                            if let service = gap.serviceName {
                                Text(service)
                                    .foregroundStyle(SteamRangerTheme.textSecondary)
                            }
                            Text(gap.date)
                                .font(.caption)
                            if let note = gap.note {
                                Text(note)
                                    .font(.caption)
                                    .foregroundStyle(SteamRangerTheme.textSecondary)
                            }
                        }
                        .foregroundStyle(SteamRangerTheme.textPrimary)
                        .srCard()
                        .listRowBackground(SteamRangerTheme.background)
                        .listRowSeparator(.hidden)
                    }
                }
            }
            .scrollContentBackground(.hidden)
            .background(SteamRangerTheme.background)
            .navigationTitle("Cover Gaps")
            .refreshable { await state.refreshGaps() }
            .task { await state.refreshGaps() }
        }
    }
}