import Foundation
import Testing
@testable import BetterHOPSPlus

@Test func offlineSnapshotRoundTrip() async throws {
    struct Sample: Codable, Sendable, Equatable {
        var name: String
    }

    let store = OfflineSnapshotStore()
    let sample = Sample(name: "cached")
    try await store.save(sample, resource: .dashboard)
    let loaded: Sample? = await store.load(Sample.self, resource: .dashboard)
    #expect(loaded == sample)
}