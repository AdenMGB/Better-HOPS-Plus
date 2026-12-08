import SwiftUI

/// Palette aligned with web `apps/web/src/assets/main.css` (ranger gold, slate background).
enum SteamRangerTheme {
    static let background = Color(red: 28 / 255, green: 25 / 255, blue: 23 / 255)
    static let card = Color(red: 28 / 255, green: 25 / 255, blue: 23 / 255).opacity(0.85)
    static let cardElevated = Color(red: 41 / 255, green: 37 / 255, blue: 36 / 255)
    static let accent = Color(red: 127 / 255, green: 29 / 255, blue: 29 / 255)
    static let gold = Color(red: 212 / 255, green: 168 / 255, blue: 83 / 255)
    static let textPrimary = Color(red: 250 / 255, green: 250 / 255, blue: 249 / 255)
    static let textSecondary = Color(red: 168 / 255, green: 162 / 255, blue: 158 / 255)
    static let textMuted = Color(red: 214 / 255, green: 211 / 255, blue: 209 / 255)
    static let vacant = Color.orange
    static let covered = Color.green
    static let borderSubtle = Color(red: 68 / 255, green: 64 / 255, blue: 60 / 255)
}

struct SRCardStyle: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding()
            .background(SteamRangerTheme.cardElevated)
            .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .stroke(SteamRangerTheme.borderSubtle.opacity(0.35), lineWidth: 1)
            )
    }
}

struct SREmptyState: View {
    var message: String

    var body: some View {
        Text(message)
            .font(.subheadline)
            .foregroundStyle(SteamRangerTheme.textSecondary)
            .multilineTextAlignment(.center)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 28)
            .padding(.horizontal, 20)
            .background(SteamRangerTheme.cardElevated.opacity(0.5))
            .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .strokeBorder(style: StrokeStyle(lineWidth: 1, dash: [6, 4]))
                    .foregroundStyle(SteamRangerTheme.borderSubtle)
            )
    }
}

struct SREyebrow: View {
    var text: String

    var body: some View {
        Text(text.uppercased())
            .font(.caption2.weight(.semibold))
            .tracking(2)
            .foregroundStyle(SteamRangerTheme.gold)
    }
}

extension View {
    func srCard() -> some View {
        modifier(SRCardStyle())
    }

    func srScreenBackground() -> some View {
        background(SteamRangerTheme.background)
    }

    func srListChrome() -> some View {
        scrollContentBackground(.hidden)
            .background(SteamRangerTheme.background)
            .foregroundStyle(SteamRangerTheme.textPrimary)
    }
}