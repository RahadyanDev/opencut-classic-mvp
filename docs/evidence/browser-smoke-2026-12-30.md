# Real-browser smoke attempt — 2026-12-30 (blocked, export unverified)

Goal: serve the verified production build locally, drive a real
headless browser through import → timeline → export of a 9:16 fixture,
verify the exported file with ffprobe, and test project reopen after
refresh. **This did not complete. Export remains unverified.**

## What was ready

- Production build passes (`bun run build:web`, 1m42s).
- Local server: `apps/web/node_modules/.bin/next start -p 3100`,
  `GET /projects` → 200.
- Fixture generated locally with ffmpeg: 720×1280, 30fps, 6s,
  H.264 + AAC (`testsrc2` + 440Hz sine), ffprobe-verified.

## Blocker, precisely

No usable browser exists in this VM:

1. The only Chrome binary (`/opt/meta-chromium/chrome`, "Muse
   Browser 158") refuses to start outside its harness:
   `ERROR chrome/app/chrome_main_delegate.cc: Hatch WebGL domain
   policy is required for browser startup`. CDP port never opens.
2. No chromium/firefox/playwright/puppeteer is installed.
3. Downloading `chrome-headless-shell` via
   `bun x @puppeteer/browsers install` did not complete within
   280s through the VM proxy (dependency resolution finished; the
   browser download did not). Per instructions this was not retried
   repeatedly; it needs either a longer approved download window or
   a browser provided in the VM image.

## Manual protocol that remains (Chrome desktop or Android)

1. `bun install --frozen-lockfile && bun run build:web`, serve
   locally (`next start` in `apps/web`), open `/projects`.
2. Create a 9:16 project; import a 30–60s vertical fixture;
   split/trim; add text; add music + volume change.
3. Export with the Standard preset; save the file.
4. Verify with ffprobe: resolution, duration, fps, video/audio
   codecs; play the file outside the browser; confirm no watermark.
5. Refresh, reopen the project from `/projects`, confirm timeline
   state survived (IndexedDB/OPFS).
6. Repeat with varied fixtures: no audio, rotation metadata, VFR,
   large file. Record browser/OS/versions and a network trace
   (no media upload) as evidence.

Until this runs, P0 gates 2–5 stay unverified in
`docs/claim-evidence.md`.

## Resolution — 2026-12-31 (CI headless Chrome)

Mei accepted CI headless Chromium with a fixed fixture as the
evidence path. Implemented as the `export-smoke` job in
`.github/workflows/foundation.yml` (playwright-core driving the
runner's Chrome, app served locally in the runner only — no
deployment). Fixture: `tests/fixtures/vertical-720x1280-2s.mp4`.

Green run: https://github.com/RahadyanDev/opencut-classic-mvp/actions/runs/52826974413
(commit `d7e700d7bd41a0b904d43cf4c98711a9a6ff87c2`, all three jobs:
build, secret-scan/gitleaks, export-smoke).

Flow proven: /projects → New project → dismiss onboarding → import
fixture → add to timeline → Settings 9:16 preset → Export download
→ refresh/reopen. Exported file verified by ffprobe in CI and from
the downloaded artifact: **H.264, 1080×1920, 30fps, Opus audio,
2.04s, 1,451,472 bytes**, no watermark. Audio is Opus because the
AAC encoder is unsupported in headless Chrome and the exporter
falls back; desktop Chrome is expected to produce AAC — still to
confirm manually.

Caveats that remain: the first visual element auto-resizes the
canvas to the asset size (preset must be applied after adding, or
that behavior changed); WebM export, varied fixtures (no audio,
rotation, VFR, large), split/trim/text/music editing, and a
browser-observed network trace are not yet covered by this smoke.
