import Foundation

enum SnapshotResource: String, CaseIterable, Sendable {
    case dashboard
    case rosterMe = "roster_me"
    case calendar
    case gaps

    var filename: String { "\(rawValue).json" }
}

/// Persists last successful BFF `data` payloads for offline use (dashboard, roster, calendar, gaps).
actor OfflineSnapshotStore {
    static let shared = OfflineSnapshotStore()

    private let directory: URL
    private let encoder = JSONEncoder()
    private let decoder = JSONDecoder()

    init(fileManager: FileManager = .default) {
        let base = fileManager.urls(for: .applicationSupportDirectory, in: .userDomainMask).first
            ?? fileManager.temporaryDirectory
        directory = base.appendingPathComponent("BetterHOPSPlus/offline", isDirectory: true)
        try? fileManager.createDirectory(at: directory, withIntermediateDirectories: true)
    }

    func save<T: Encodable & Sendable>(_ value: T, resource: SnapshotResource) throws {
        let data = try encoder.encode(value)
        let url = directory.appendingPathComponent(resource.filename)
        try data.write(to: url, options: [.atomic])
    }

    func load<T: Decodable & Sendable>(_ type: T.Type, resource: SnapshotResource) -> T? {
        let url = directory.appendingPathComponent(resource.filename)
        guard let data = try? Data(contentsOf: url) else { return nil }
        return try? decoder.decode(T.self, from: data)
    }

    func savedAt(resource: SnapshotResource) -> Date? {
        let url = directory.appendingPathComponent(resource.filename)
        guard let attrs = try? FileManager.default.attributesOfItem(atPath: url.path),
              let date = attrs[.modificationDate] as? Date
        else { return nil }
        return date
    }
}