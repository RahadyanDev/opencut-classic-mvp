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
