# Hambone Media Client

A mobile-first browser/PWA frontend for the native Rust [Hambone Media Server](https://github.com/hambonesoftware/Hambone-Media-Server). No hosted account, media proxy or external CDN.

## Installation

1. Follow the server's secure LAN setup and configure a trusted HTTPS certificate. The private server must be reachable from the iPhone.
2. Serve the files in `public/` under the server's `/client/` route, and its bundled HLS.js at `/hls.js`. See the server deployment documentation. Do not host the private app on an unrelated origin or disable TLS/CORS.
3. Open the server's actual `https://your-server/client/` address in Safari, sign in using your local server account, then Share → Add to Home Screen.

The public GitHub Pages site is the separate `pages/` directory: an illustrative preview and HTTPS connect form. It doesn't access private APIs or accept credentials. The public launcher itself is installable; its worker caches only its public demo shell, never the server address or anything from your server. The full live app is installed from the server. Its connect form performs ordinary browser navigation to your server's exact /client/ address.

## What works

- Local cookie login/logout, permitted libraries, media browsing/search, favorites, continue watching and ordered collections.
- Original media when the browser supports its format; server conversion at 720p/1080p if configured, and prepared HLS VOD at 360/720/1080p with native Safari priority or the server's locally bundled HLS.js elsewhere.
- Multiple audio tracks picked for conversion/adaptive preparation (FFprobe required); browser-native original audio/captions are browser dependent. Available local/embedded text captions in media controls.
- Photos and music, server-backed progress, touch-first responsive layout.
- Installable shell on trusted HTTPS. Offline mode shows only the public shell; private catalog, artwork and playback require the server.

HLS is prepared rather than live; longer titles may take time. Progressive seeking is bounded by the server and resume starts a new conversion at the saved position. Native Safari chooses HLS quality automatically; manual quality selection needs HLS.js. No mobile app store, TV/DVR, offline downloads or internet remote-access setup.

## Security

The app is same-origin with the server. It never stores the returned session token; browser HttpOnly cookies authenticate requests. The service worker only precaches seven fixed public shell URLs without credentials. API, artwork, audio/video, HLS playlists and segments, request ranges, cross-origin requests, and the unversioned HLS library are never cached by the service worker. Navigation uses network-first with the static login shell as offline fallback. The public Pages frontend never makes private API calls. Bump the service worker shell cache version when changing deployed public files.

## Checks

```sh
node --check public/app.js
node --check public/sw.js
node --check pages/connect.js
node tests/check.mjs
```

For a true end-to-end browser smoke test use an isolated Hambone server with a generated fixture and test account, see `tests/browser_smoke.py`. No production media or credentials should be committed. Actual iPhone Safari and installed-PWA behavior require testing on a physical iPhone on trusted HTTPS.

