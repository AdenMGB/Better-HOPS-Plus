# Better HOPS Plus — iOS (SwiftUI + xtool)

Native SwiftUI client for the [Better HOPS Plus](https://github.com/AdenMGB/Better-HOPS-Plus) BFF. Targets **iOS 17+**, built with [xtool](https://github.com/xtool-org/xtool) on Linux, macOS, or WSL.

## Features

- Tab bar: **Home**, **My Roster**, **Calendar**, **Cover Gaps**
- `APIClient` against the Worker BFF (production or local dev)
- `URLCache` (32 MB disk) plus **on-disk JSON snapshots** for dashboard, roster, and calendar when offline
- Steam Ranger–styled dark UI (read-only; no HOPS mutations from the app)

## API contract (BFF)

The iOS app talks only to **`https://bh.adenmgb.com/api/*`** (or dev). It does **not** embed HOPS credentials beyond the login form (session cookie is handled by `URLSession`).

| Method | Path | Response shape (JSON) |
|--------|------|------------------------|
| `POST` | `/api/auth/login` | `{ "ok": true, "user": { "id", "display_name", "email?" } }` |
| `POST` | `/api/auth/logout` | `204` / empty |
| `GET` | `/api/me` | `{ "id", "display_name", "email?" }` |
| `GET` | `/api/services/today` | `TodayDashboard` — `services_today[]`, `my_next_turn?`, `open_gaps_count`, `updated_at?`, `sync_meta?` |
| `GET` | `/api/roster/me` | `{ "items": [MyTurn…], "sync_meta?" }` |
| `GET` | `/api/roster/gaps` | `{ "items": [CoverGap…], "sync_meta?" }` |
| `GET` | `/api/calendar?from=YYYY-MM-DD&to=YYYY-MM-DD` | `{ "items": [OpsCalendarEntry…], "sync_meta?" }` |

Field names use **snake_case** on the wire (`APIClient` uses `JSONEncoder`/`JSONDecoder` snake_case strategies).

### Local development

- Production base URL: `https://bh.adenmgb.com/api`
- Dev (DEBUG builds): `http://127.0.0.1:8787/api` (Wrangler dev)
- Force production in debug: `BHP_API_ENV=production`

## xtool setup on Linux

Prerequisites:

1. **Swift 6.4** — [swift.org/install/linux](https://www.swift.org/install/linux)
2. **usbmuxd** — `sudo apt-get install usbmuxd libimobiledevice-utils` (for device install)
3. **Xcode.xip** — download from Apple Developer (browser login); path required once for the iOS SDK
4. **xtool** AppImage (latest release):

```bash
curl -fL \
  "https://github.com/xtool-org/xtool/releases/latest/download/xtool-$(uname -m).AppImage" \
  -o xtool
chmod +x xtool
sudo mv xtool /usr/local/bin/xtool
xtool --version
```

One-time configuration:

```bash
xtool setup
# API key (paid Apple Developer) or password-based Apple ID
# Then provide path to Xcode.xip when prompted
swift sdk list   # should list darwin / iOS SDK
```

## Build and run

From this directory (`apps/ios`):

```bash
# Build .app bundle (no device required)
xtool dev build

# Build and install on USB-connected iPhone
xtool dev
```

Artifacts land under `./xtool/BetterHOPSPlus.app` (gitignored).

### SwiftPM tests (host toolchain)

When Swift is installed with the iOS SDK:

```bash
swift test
```

## Project layout

```
apps/ios/
  Package.swift          # SwiftPM library product (xtool wraps as iOS app)
  xtool.yml              # bundle ID + display name
  Sources/BetterHOPSPlus/
    Networking/          # APIClient, URLCache, OfflineSnapshotStore
    Views/               # SwiftUI tabs
  Tests/
```

## CI note

A full `xtool dev build` on Linux requires the **Darwin Swift SDK** from `xtool setup` + `Xcode.xip`. CI jobs should treat iOS build as **optional** until those secrets/SDK inputs exist on the runner.