import SwiftUI

struct ContentView: View {
    @Bindable var state: AppState

    var body: some View {
        Group {
            if state.isAuthenticated {
                MainTabView(state: state)
            } else {
                LoginView(state: state)
            }
        }
        .preferredColorScheme(.dark)
        .task { await state.restoreSession() }
    }
}