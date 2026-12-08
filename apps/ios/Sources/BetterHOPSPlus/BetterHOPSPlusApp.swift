import SwiftUI

@main
struct BetterHOPSPlusApp: App {
    @StateObject private var store = AppStore()

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(store)
                .task {
                    await store.loadCached()
                }
        }
    }
}