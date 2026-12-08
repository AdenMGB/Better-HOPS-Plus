import SwiftUI

struct LoginView: View {
    @Bindable var state: AppState
    @State private var username = ""
    @State private var password = ""
    @State private var isSubmitting = false

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            Text("Better HOPS Plus")
                .font(.largeTitle.bold())
                .foregroundStyle(SteamRangerTheme.gold)
            Text("Read-only roster, calendar, and cover gaps for Steam Ranger volunteers.")
                .foregroundStyle(SteamRangerTheme.textSecondary)

            TextField("HOPS username", text: $username)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .padding()
                .background(SteamRangerTheme.card)
                .clipShape(RoundedRectangle(cornerRadius: 10))

            SecureField("Password", text: $password)
                .padding()
                .background(SteamRangerTheme.card)
                .clipShape(RoundedRectangle(cornerRadius: 10))

            if let error = state.lastError {
                Text(error)
                    .font(.footnote)
                    .foregroundStyle(SteamRangerTheme.accent)
            }

            Button {
                Task { await submit() }
            } label: {
                HStack {
                    if isSubmitting {
                        ProgressView()
                    }
                    Text("Sign in")
                        .fontWeight(.semibold)
                }
                .frame(maxWidth: .infinity)
                .padding()
                .background(SteamRangerTheme.accent)
                .foregroundStyle(.white)
                .clipShape(RoundedRectangle(cornerRadius: 10))
            }
            .disabled(isSubmitting || username.isEmpty || password.isEmpty)

            Spacer()
        }
        .padding()
        .background(SteamRangerTheme.background)
    }

    private func submit() async {
        isSubmitting = true
        defer { isSubmitting = false }
        do {
            try await state.login(username: username, password: password)
        } catch {
            state.lastError = error.localizedDescription
        }
    }
}