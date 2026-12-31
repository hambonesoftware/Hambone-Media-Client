# Hambone Media Client

Private shell 1.0.0. A mobile-first browser/PWA frontend for the native Rust [Hambone Media Server](https://github.com/hambonesoftware/Hambone-Media-Server). No hosted account, media proxy or external CDN.

## Installation

1. Follow the server's secure LAN setup and configure a trusted HTTPS certificate. The private server must be reachable from the iPhone.
2. The single HMS executable embeds a reviewed, source-pinned copy of these private shell assets at `/client/` and its bundled HLS.js at `/hls.js`. See server deployment documentation for explicitly configured trusted packages. Do not host the private app on an unrelated origin or disable TLS/CORS.
3. Open the server's actual `https://your-server/client/` address in Safari, sign in using your local server account, then Share → Add to Home Screen.

The public GitHub Pages site is the separate `pages/` directory: an illustrative preview and HTTPS connect form. It doesn't access private APIs or accept credentials. The public launcher itself is installable; its worker caches only its public demo shell, never the server address or anything from your server. The full live app is installed from the server. Its connect form performs ordinary browser navigation to your server's exact /client/ address.

## Private-client features

- Local cookie authentication, permitted libraries, search/favorites, continue watching, grouped series, artists, albums, photo albums, genres and possible duplicate candidates. Possible duplicates are metadata-based review candidates only; no files are removed.
- Ordered collections and group playback queues: previous/next, shuffle/repeat, dedicated music presentation and an explicit start/pause photo slideshow.
- Original video/audio where the browser supports its container and codec. Server conversion at 720p/1080p if configured. Prepared HLS VOD offers 360/720/1080p renditions; native Safari chooses adaptive quality automatically, and locally bundled HLS.js offers manual quality choices on supported browsers.
- Capability-gated **fast stream** starts after the first validated segment, then encodes the remainder at one chosen fixed profile (360p, 720p or 1080p). Source-time jumps and changing fixed quality restart the stream. This is not live adaptive quality switching.
- Available text captions, multiple audio tracks for conversion/HLS, and validated source chapters. Chapters seek within original or prepared playback and restart fast streams at the specified source offset. Converted streams have limited seeking. Reported PQ/HLG transfer is a source-format notice, not verification of an HDR display. For known eligible tagged 10-bit sources, a server whose CPU FFmpeg/FFprobe pass the tone-map self-test exposes a separate opt-in HDR-to-SDR progressive H.264 conversion. Source-position, chapter, audio and resolution restarts preserve that explicit choice; original playback/HLS are unchanged. Unsupported sources/builds do not silently fall back. Bitmap subtitles are flagged, not converted or burned in.
- If an administrator explicitly enables downloads, unrestricted accounts may save **original files** to their device Downloads/Files. There is no in-app private media cache or managed offline vault. Logout and revocation cannot erase downloaded copies, and device-configured cloud services may sync them.
- Native AirPlay picker only when the device exposes that Apple media capability and detects an available target. Receivers may not support the private TLS certificate or authenticated server; physical Safari/AirPlay behavior remains device-dependent. No generic Cast, proxy, or credential URL workaround.
- Installable shell on trusted HTTPS, including an existing private overlay network only if the server administrator configures and verifies it. Offline mode shows the static login shell, not private catalog/artwork/playback. No native iOS IPA, app store, Live TV/DVR, automatic router, trust-store, or overlay provisioning.

## Security

The app is same-origin with the server. It never stores the returned session token; browser HttpOnly cookies authenticate requests. The service worker only precaches seven fixed public shell URLs without credentials. API, artwork, audio/video, HLS playlists and segments, request ranges, cross-origin requests, and the unversioned HLS library are never cached by the service worker. Navigation uses network-first with the static login shell as offline fallback. The public Pages frontend never makes private API calls. The 1.0.0 private shell uses `hambone-client-shell-v1.0.0-4`; activation removes older Hambone shell cache versions without deleting unrelated caches. Bump this version whenever deploying changed private shell files.

## Checks

```sh
node --check public/app.js
node --check public/sw.js
node --check pages/connect.js
node tests/check.mjs
```

For a true end-to-end browser smoke test use an isolated Hambone server with a generated fixture and test account, see `tests/browser_smoke.py` here and the server candidate’s flagship browser acceptance scripts. They exercise generated video/audio/photo fixtures, groups, playback, error recovery, and explicit download policy. No production media or credentials should be committed. The actual iPhone Safari, installed-PWA behavior and native AirPlay receiver require physical validation using trusted HTTPS.

