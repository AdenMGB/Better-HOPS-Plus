import SwiftUI

@main
struct BetterHOPSPlusApp: App {
    @State private var appState = AppState()

    var body: some Scene {
        WindowGroup {
            ContentView(state: appState)
        }
    }
}