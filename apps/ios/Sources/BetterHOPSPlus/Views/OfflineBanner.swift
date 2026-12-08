import SwiftUI

struct OfflineBanner: View {
    var isOffline: Bool
    var snapshotAt: Date?

    var body: some View {
        if isOffline {
            HStack(spacing: 8) {
                Image(systemName: "wifi.slash")
                VStack(alignment: .leading, spacing: 2) {
                    Text("Showing cached data")
                        .font(.footnote.weight(.semibold))
                    if let snapshotAt {
                        Text("Last saved \(snapshotAt.formatted(date: .abbreviated, time: .shortened))")
                            .font(.caption2)
                    }
                }
                Spacer()
            }
            .foregroundStyle(SteamRangerTheme.gold)
            .padding(10)
            .background(SteamRangerTheme.card)
        }
    }
}