import SwiftUI

struct MainTabView: View {
    @Bindable var state: AppState

    var body: some View {
        TabView {
            HomeView(state: state)
                .tabItem { Label("Home", systemImage: "house.fill") }

            MyRosterView(state: state)
                .tabItem { Label("My Roster", systemImage: "person.crop.rectangle.stack") }

            CalendarView(state: state)
                .tabItem { Label("Calendar", systemImage: "calendar") }

            CoverGapsView(state: state)
                .tabItem { Label("Cover Gaps", systemImage: "exclamationmark.circle") }
        }
        .tint(SteamRangerTheme.gold)
    }
}