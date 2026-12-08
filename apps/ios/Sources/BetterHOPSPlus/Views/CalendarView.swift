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
                    VStack(alignment: .leading, spacing: 6) {
                        SREyebrow(text: "Planning")
                        Text("Operations calendar")
                            .font(.title2.bold())
                            .foregroundStyle(SteamRangerTheme.textPrimary)
                        Text("Upcoming runs and operational dates in your selected range.")
                            .font(.subheadline)
                            .foregroundStyle(SteamRangerTheme.textSecondary)
                    }
                    .listRowBackground(Color.clear)
                    .listRowInsets(EdgeInsets(top: 4, leading: 0, bottom: 8, trailing: 0))
                }

                Section {
                    OfflineBanner(isOffline: state.usingOfflineData, snapshotAt: state.lastSnapshotAt)
                }
                .listRowBackground(Color.clear)
                .listRowInsets(EdgeInsets())

                if state.isLoadingCalendar && state.calendarEntries.isEmpty {
                    Section {
                        ProgressView("Loading calendar…")
                            .tint(SteamRangerTheme.gold)
                    }
                } else if grouped.isEmpty {
                    Section {
                        SREmptyState(message: "No calendar entries in this range.")
                    }
                    .listRowBackground(Color.clear)
                } else {
                    ForEach(grouped, id: \.0) { date, entries in
                        Section {
                            ForEach(entries) { entry in
                                CalendarEntryRow(entry: entry)
                                    .listRowBackground(SteamRangerTheme.background)
                                    .listRowSeparator(.hidden)
                            }
                        } header: {
                            Text(formattedSectionDate(date))
                                .foregroundStyle(SteamRangerTheme.gold)
                        }
                    }
                }
            }
            .srListChrome()
            .navigationTitle("Calendar")
            .refreshable { await state.refreshCalendar() }
            .task { await state.refreshCalendar() }
        }
    }

    private func formattedSectionDate(_ iso: String) -> String {
        let parser = ISO8601DateFormatter()
        parser.formatOptions = [.withFullDate]
        guard let date = parser.date(from: iso) else { return iso }
        return date.formatted(date: .complete, time: .omitted)
    }
}

private struct CalendarEntryRow: View {
    let entry: OpsCalendarEntry

    private var isCockleTrain: Bool {
        entry.emphasis == "cockle-train"
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            if let kind = entry.kind {
                Text(kind.replacingOccurrences(of: "-", with: " ").capitalized)
                    .font(.caption)
                    .foregroundStyle(SteamRangerTheme.textSecondary)
            }
            Text(entry.title)
                .fontWeight(.semibold)
                .foregroundStyle(SteamRangerTheme.textPrimary)
            if let description = entry.description, !description.isEmpty {
                Text(description)
                    .font(.subheadline)
                    .foregroundStyle(SteamRangerTheme.textMuted)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
        .padding()
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(
            RoundedRectangle(cornerRadius: 12, style: .continuous)
                .fill(isCockleTrain ? SteamRangerTheme.accent.opacity(0.25) : SteamRangerTheme.cardElevated)
        )
        .overlay(
            RoundedRectangle(cornerRadius: 12, style: .continuous)
                .stroke(
                    isCockleTrain ? SteamRangerTheme.gold.opacity(0.35) : SteamRangerTheme.borderSubtle.opacity(0.35),
                    lineWidth: 1
                )
        )
    }
}