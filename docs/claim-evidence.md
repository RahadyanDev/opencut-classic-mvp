# Claim vs evidence

Audit claims come from Ruthven's audit (2026-12-30), which was based on
README/repo status and published classic features, **not** a local build.
A claim moves to "proven" only with measured evidence at a named commit.
Pinned upstream basis: `cf5e79e919144200294fb9fed22a222592a0aeea`.

| Claim | Source | Status | Evidence |
|---|---|---|---|
| Classic is archived, MIT, last commit `cf5e79e9` | GitHub API | Proven | Verified 2026-12-30 before forking |
| Rewrite is a scaffold, not a usable editor | Rewrite README | Proven (as documented) | Audit §1; not build-tested |
| Classic has multi-track timeline, split/trim, ripple | Published features/README | Unverified | Needs smoke test |
| Text editing with styling | Published features | Unverified | Needs smoke test |
| Local Whisper auto-caption exists | Code present: `apps/web/src/transcription/`, `services/transcription/worker.ts` | Code present; behavior unverified | `docs/caption-code-map.md` |
| Indonesian (`id`) caption selectable | Code inspection | **Disproven today**: language list has 9 codes, no `id` | `apps/web/src/transcription/languages.ts` |
| MP4 export without watermark | CI export-smoke | **Proven 2026-12-31** | Run 52826974413: H.264 1080×1920 30fps + Opus audio, 2.04s, ffprobe-verified, artifact `export-smoke-evidence`. WebM not yet tested |
| Project save/reopen locally, no account | README privacy claim | Partially proven | Zero-config build + local serve verified 2026-12-31 (no env placeholders; auth/feedback/sounds 503). IndexedDB + OPFS adapters in code; refresh/reopen proven in CI export-smoke run 52826974413 |
| Videos stay on device (no upload) | README | Code-audited, browser trace pending | `docs/network-and-storage.md`: no media-upload path found; Databuddy analytics + BotID removed 2026-12-30; model/font/Freesound/Marble/auth calls documented. Still needs observed network trace in real-browser smoke |
| Clean build from README (`bun install`, `bun run build:web`) | README | Proven after 5 minimal fixes (upstream did not build as-is) | `docs/baseline-build.md` 2026-12-30 |
| P0 effort 19–43 person-days / 3–6 weeks | Audit estimate | Unverified | Re-estimate after baseline + smoke test |
| Small Whisper model is good enough for Indonesian | Assumption | Unverified | Fixture protocol in Ruthven's prep doc; target WER ≤15/100 on clean fixture |

| CI build green | foundation.yml first run | **Failed first run, root-caused** | Run 52792025048: duplicate Next 16.2.4 (root) vs 16.1.3 (web) type clash via botid. Fixed: root next pinned 16.1.3, BotID removed, typecheck added to CI. Awaiting next run |
| Typecheck clean | `bun run typecheck` (apps/web) | Proven 2026-12-30 | After `@types/bun` + css declaration + 2 test fixes; runs in CI |
| Unit tests | `bun test` | **218 pass / 0 fail** (2026-12-31) | Mask failures root-caused: 2 stale test expectations (scale snap now reports both edge guides; de Casteljau split carries handles) + 1 missing canvas in test env (deterministic OffscreenCanvas stub in preload). Tests now run in CI |
| Dependency vulnerabilities | Dependabot | Triaged 2026-12-31; Next upgraded 16.1.3 → 16.4.5 | Smallest 16.x covering every Next alert patched-version (max 16.4.5). Remaining: sharp/zod/drizzle-orm (npm), rustls/time (Cargo) — see baseline sprint 3. Open alerts after upgrade: 17 (was 100+ at query time); no Next alerts remain |
| Zero-config local startup | Env schema + local smoke | Proven 2026-12-31 | Build with no `.env.local`/placeholders passes; `/`, `/projects`, `/api/health` 200; auth/feedback/sounds honest 503 |
| Whisper model artifact pinned | HF API + code | Proven 2026-12-31 | Revision + q4 file sha256/sizes in `docs/license-inventory.md`; worker passes revision; medium removed (repo does not exist); consent UI gates download |
| Export 9:16 in real browser | CI export-smoke job | **Proven 2026-12-31** | https://github.com/RahadyanDev/opencut-classic-mvp/actions/runs/52826974413 — all 3 jobs green (build/typecheck/tests, gitleaks, export-smoke). Fixture `tests/fixtures/vertical-720x1280-2s.mp4`, preset applied after timeline add, reopen-after-refresh included |
