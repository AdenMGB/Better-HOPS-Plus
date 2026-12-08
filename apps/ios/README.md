# Better HOPS Plus — iOS (SwiftUI + xtool)

Native SwiftUI client for the [Better HOPS Plus](https://github.com/AdenMGB/Better-HOPS-Plus) BFF. Targets **iOS 17+**, built with [xtool](https://github.com/xtool-org/xtool) on Linux, macOS, or WSL.

## Features

- Tab bar: **Home**, **My Roster**, **Calendar**, **Cover Gaps**
- `APIClient` against the Worker BFF (production or local dev)
- `URLCache` (32 MB disk) plus **on-disk JSON snapshots** for dashboard, roster, calendar, and gaps when offline
- Steam Ranger–styled dark UI with gold accents (aligned with `apps/web` Steam Ranger theme)
- Read-only; no HOPS mutations from the app

## API contract (BFF)

The iOS app talks only to **`https://bh.adenmgb.com/api/*`** (or dev). It does **not** embed HOPS credentials beyond the login form (session cookie is handled by `URLSession`).

Responses use the same envelope as `@bh/shared` (`{ "data": …, "syncMeta": … }`) with **camelCase** field names on the wire.

| Method | Path | `data` shape |
|--------|------|----------------|
| `POST` | `/api/auth/login` | `UserProfile` `{ id, displayName, department? }` |
| `POST` | `/api/auth/logout` | `{ ok: true }` |
| `GET` | `/api/me` | `UserProfile` |
| `GET` | `/api/services/today` | `TodayDashboard` — `todayServices[]`, `nextTurn?`, `gapCount` |
| `GET` | `/api/roster/me` | `[MyTurn]` |
| `GET` | `/api/roster/gaps` | `[CoverGap]` |
| `GET` | `/api/calendar?from=YYYY-MM-DD&to=YYYY-MM-DD` | `[OpsCalendarEntry]` |

### Local development

- Production base URL: `https://bh.adenmgb.com/api`
- Dev (DEBUG builds): `http://127.0.0.1:8787/api` (Wrangler dev)
- Force production in debug: `BHP_API_ENV=production`

## Offline snapshots

When a authenticated GET succeeds, `APIClient` writes the decoded **`data`** payload to disk. On transport or server failure, the client returns the last saved payload and marks the session as offline.

| Concern | Behavior |
|---------|----------|
| Storage location | `Application Support/BetterHOPSPlus/offline/` |
| Files | `dashboard.json`, `roster_me.json`, `calendar.json`, `gaps.json` |
| Write timing | After each successful network response (atomic write) |
| Read timing | When `URLSession` throws or returns a non-success status and a snapshot file exists |
| UI signal | `OfflineBanner` on each tab when `AppState.usingOfflineData` is true; `lastSnapshotAt` is the file modification date |
| Calendar range | Calendar tab queries roughly one month back through two months ahead; the cached snapshot is the **last successful range response** (not merged across ranges) |

`URLCache` may still serve stale HTTP cache entries; snapshots are the explicit offline contract for roster, calendar, dashboard, and gaps.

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

### Linux agent verification

A full `xtool dev build` is not available on typical Linux agents without the Darwin SDK. To sanity-check sources locally:

```bash
# Optional: host Swift only (no iOS SDK) — parse-check library sources
swift build 2>/dev/null || true
```

Review `Package.swift`, model/view name alignment, and `APIClient` envelope decoding before merge.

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