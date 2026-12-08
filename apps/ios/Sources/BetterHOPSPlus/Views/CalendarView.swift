import SwiftUI

struct CalendarView: View {
    @Bindable var state: AppState

  private var grouped: [(String, [OpsCalendarEntry])] {
        let dict = Dictionary(grouping: state.calendarEntries, by: \.date)
        return dict.keys.sorted().map { ($0, dict[$0] ?? []) }
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    OfflineBanner(isOffline: state.usingOfflineData, snapshotAt: state.lastSnapshotAt)
                }
                .listRowBackground(Color.clear)

                if grouped.isEmpty {
                    if state.isLoadingCalendar {
                        ProgressView("Loading calendar…")
                    } else {
                        Text("No calendar entries in range.")
                            .foregroundStyle(SteamRangerTheme.textSecondary)
                    }
                } else {
                    ForEach(grouped, id: \.0) { date, entries in
                        Section(date) {
                            ForEach(entries) { entry in
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(entry.title)
                                        .fontWeight(.semibold)
                                    if let category = entry.category {
                                        Text(category)
                                            .font(.caption)
                                            .foregroundStyle(SteamRangerTheme.textSecondary)
                                    }
                                }
                            }
                        }
                    }
                }
            }
            .scrollContentBackground(.hidden)
            .background(SteamRangerTheme.background)
            .navigationTitle("Calendar")
            .refreshable { await state.refreshCalendar() }
            .task { await state.refreshCalendar() }
        }
    }
}