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
| MP4/WebM export without watermark | Published features | Unverified | Needs export + ffprobe evidence |
| Project save/reopen locally, no account | README privacy claim | Unverified | IndexedDB + OPFS adapters confirmed in code; refresh/reopen test blocked with browser smoke. Env schema still requires auth/DB placeholder vars at startup |
| Videos stay on device (no upload) | README | Code-audited, browser trace pending | `docs/network-and-storage.md`: no media-upload path found; Databuddy analytics + BotID removed 2026-12-30; model/font/Freesound/Marble/auth calls documented. Still needs observed network trace in real-browser smoke |
| Clean build from README (`bun install`, `bun run build:web`) | README | Proven after 5 minimal fixes (upstream did not build as-is) | `docs/baseline-build.md` 2026-12-30 |
| P0 effort 19–43 person-days / 3–6 weeks | Audit estimate | Unverified | Re-estimate after baseline + smoke test |
| Small Whisper model is good enough for Indonesian | Assumption | Unverified | Fixture protocol in Ruthven's prep doc; target WER ≤15/100 on clean fixture |

| CI build green | foundation.yml first run | **Failed first run, root-caused** | Run 52792025048: duplicate Next 16.2.4 (root) vs 16.1.3 (web) type clash via botid. Fixed: root next pinned 16.1.3, BotID removed, typecheck added to CI. Awaiting next run |
| Typecheck clean | `bun run typecheck` (apps/web) | Proven 2026-12-30 | After `@types/bun` + css declaration + 2 test fixes; runs in CI |
| Unit tests | `bun test` | 215 pass / 3 fail | Wasm load failure fixed with test-only mock; remaining 3 are mask snap tests (2 behavior diffs, 1 DOM canvas) |
| Dependency vulnerabilities | Dependabot | Alerts enabled 2026-12-30; 62 open (4 critical/22 high/26 medium/10 low) | `bun audit` 403 and OSV API timeout from VM; recheck Dependabot before release |
