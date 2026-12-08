import SwiftUI

enum SteamRangerTheme {
    static let background = Color(red: 0.12, green: 0.11, blue: 0.10)
    static let card = Color(red: 0.18, green: 0.16, blue: 0.15)
    static let accent = Color(red: 0.72, green: 0.18, blue: 0.22)
    static let gold = Color(red: 0.82, green: 0.65, blue: 0.32)
    static let textPrimary = Color(red: 0.95, green: 0.93, blue: 0.90)
    static let textSecondary = Color(red: 0.72, green: 0.68, blue: 0.64)
    static let vacant = Color.orange
    static let covered = Color.green
}

struct SRCardStyle: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding()
            .background(SteamRangerTheme.card)
            .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
    }
}

extension View {
    func srCard() -> some View {
        modifier(SRCardStyle())
    }
}