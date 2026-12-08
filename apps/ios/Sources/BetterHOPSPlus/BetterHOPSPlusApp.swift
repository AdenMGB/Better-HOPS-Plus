import SwiftUI

@main
struct BetterHOPSPlusApp: App {
    @State private var state = AppState()

    var body: some Scene {
        WindowGroup {
            Group {
                if state.isAuthenticated {
                    MainTabView(state: state)
                } else {
                    LoginView(state: state)
                }
            }
            .preferredColorScheme(.dark)
            .task {
                await state.restoreSession()
            }
        }
    }
}