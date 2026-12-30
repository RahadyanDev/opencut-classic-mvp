# Baseline build, secret scan, smoke test, audit

Date: 2026-12-30. Basis: upstream classic
`cf5e79e919144200294fb9fed22a222592a0aeea` plus the minimal fixes below.
Environment: Linux VM, Bun 1.4.4 (repo pins `packageManager: bun@1.2.18`
— mismatch recorded; CI uses the pinned 1.2.18), Node v24.22.1,
git 2.43.0. No deployment: local testing only, per Rizqy (2026-12-30).

## 1. Secret scan

Tool: documented pattern scan (gitleaks/trufflehog not available in the
VM). Patterns: AWS access keys, GitHub tokens, OpenAI/Google/Slack/
Stripe keys, private-key headers, JWTs, and quoted generic
api-key/secret/password/token assignments (placeholder values excluded).
Scope: all 1,128 tracked files at the pinned tree **and** every added
line in full git history (1,567 commits).

Result: **0 findings** in tree and 0 in history for every pattern.
Limit: pattern scans miss unquoted or novel-format secrets; rerun with
gitleaks before any public release.

## 2. Baseline build (per README)

Steps run: `cp apps/web/.env.example apps/web/.env.local` (placeholder
values only, no real secrets; `.env.local` is gitignored). Docker
db/redis **skipped**: README marks Docker optional for frontend work,
and the build + local smoke below passed without it; auth/DB-backed
features are therefore unverified.

| Command | Result |
|---|---|
| `bun install --frozen-lockfile` | Pass — 973 packages, 223s, `bun.lock` unchanged |
| `bun run build:web` (first attempt) | **Fail** — Turbopack could not fetch Inter from Google Fonts (TLS through VM proxy; `NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1` did not help; webpack fallback is not configured for the WASM module) |
| `bun run build:web` (after font fix) | **Fail** — upstream type errors (below) |
| `bun run build:web` (after type fixes) | **Pass** — Next.js 16.1.3 Turbopack, all routes built, 2m34s |
| `bun run lint:web` | **Fail** — 133 problems (112 errors, 21 warnings), all pre-existing upstream style/type-assertion errors; not fixed in this sprint, excluded from CI with this record |
| `bun test` | 179 pass, **4 fail** (183 tests, 31 files) — all 4 failures are `wasm.__wbindgen_start is not a function` when loading `opencut-wasm` under `bun test`; excluded from CI until the wasm test setup is fixed |
| `tsc --noEmit` (apps/web) | Clean except `bun:test` module types in test files and the CSS side-effect import (both covered by Next's own typecheck, which passes in build) |
| `bun audit` | **Blocked** — registry advisories endpoint returned HTTP 403 from this VM; severity counts unknown. Rerun where registry access works; no dependencies were upgraded in this sprint |

### Minimal fixes made (no feature refactor)

1. `apps/web/src/app/layout.tsx`: removed build-time Google Fonts fetch
   (`next/font/google` Inter) in favor of the system sans stack —
   local-first and makes offline/proxied builds work. Revisit when
   branding vendors a font.
2. `apps/web/src/actions/keybinding.ts`: implemented the missing
   `isShortcutKey` guard its caller already imported.
3. `apps/web/src/actions/types.ts`: implemented the missing
   `isActionWithOptionalArgs` guard (actions in `ACTIONS` minus the two
   required-args media-removal actions).
4. `migrations/runner.ts`, `migrations/v1-to-v2.ts`: updated
   `IndexedDBAdapter` construction/`set` calls to the current
   object-argument API.
5. `stickers/providers/index.ts`: updated `register` call to the current
   `{ key, definition }` API.

These were upstream mid-refactor breakages: classic at the pinned SHA
did not typecheck/build as-is.

## 3. Smoke test (local only)

Production server from the verified build, correct app-local Next
binary (`apps/web/node_modules/.bin/next start -p 3100`; the hoisted
root Next 16.2.4 crashes against the 16.1.3 build — recorded as a
tooling hazard):

| Route | Result |
|---|---|
| `GET /` | 200, 55,453 B |
| `GET /projects` | 200, 58,213 B |
| `GET /api/health` | 200 |

**Not verified:** the 9:16 editor flow through export. It needs a real
browser (WebGPU/WASM, media import, IndexedDB) and cannot be honestly
automated in this headless VM. Required protocol before claiming P0
gates 2–5: Chrome desktop, 30–60s vertical fixture → 9:16 project →
import → split/trim → text → music + volume → export Standard preset →
verify output with ffprobe (resolution/duration/fps/codec/audio) and
playback outside the browser; plus refresh/reopen project test and
varied fixtures (no audio, rotation metadata, VFR, large file).

## 4. CI

Added `.github/workflows/foundation.yml`: `contents: read` only, Bun
1.2.18 (pinned), frozen install, `bun run build:web` — only commands
verified locally above. Lint/test excluded for the recorded failures,
not masked. The upstream `bun-ci.yml` workflow still exists unchanged;
its first run on this fork will show whether its WASM-build path works.

## 5. Dependency audit

Blocked (403 above). Counts: unknown — not zero. Next step: run
`bun audit` / OSV scan in CI or an unblocked network, then triage
without mass upgrades.

## 6. Foundation sprint 2 (2026-12-30, Mei's pre-caption list)

- **CI first run failed** (run 52792025048, build step): duplicate
  Next versions — root `next: ^16.1.3` resolved 16.2.4, `apps/web`
  pins 16.1.3, hoisted botid types clashed in `next.config.ts`.
  Fixed by pinning root `next` to 16.1.3 and removing BotID.
  Upstream `bun-ci.yml` was still queued/running at last check.
- **Typecheck:** now passes (`@types/bun`, css declaration, 2 test
  fixes) and runs in `foundation.yml` before build.
- **Tests:** wasm load failure fixed with a test-only mock preload;
  baseline is now **215 pass / 3 fail** (mask snap tests; see
  `docs/foundation-fixes.md`). Lint baseline unchanged: 133 problems
  (112 errors, 21 warnings), triaged by rule in foundation-fixes.
- **Real-browser smoke:** attempted, blocked — no usable browser in
  the VM (policy-locked Chrome; headless-shell download timed out).
  Evidence and manual protocol: `docs/evidence/browser-smoke-2026-12-30.md`.
  Export/reopen remain **unverified**.
- **Assets:** sponsor logos removed, sponsor list emptied, README
  rewritten without sponsor/desktop/self-hosting/upstream-contributing
  claims; OpenCut logos/icons/favicon/marketing images replaced with
  locally generated placeholders; flag SVGs identified as
  lipis/flag-icons (MIT, attribution added); font atlas documented
  under Google Fonts open licenses. Landing hero/effect previews now
  show placeholders. Build re-verified after changes.
- **Telemetry removed:** Databuddy analytics, BotID, dev react-scan.
  Full record: `docs/network-and-storage.md`.
- **Whisper licenses:** OpenAI HF cards Apache-2.0 (GitHub MIT);
  onnx-community conversions declare no separate license. Approx q4
  sizes tiny ≈40 MB, small ≈250 MB, medium ≈780 MB, turbo ≈800 MB.
  Details in `docs/license-inventory.md`.
- **Dependency audit:** `bun audit` still 403 from VM; OSV API
  querybatch timed out. Alternative: GitHub Dependabot vulnerability
  alerts **enabled** on the repo 2026-12-30; alerts populated within minutes: **62 open (4 critical, 22 high,
  26 medium, 10 low; 50 npm, 12 Rust)**, dominated by the pinned
  Next.js 16.1.3 advisories plus sharp/zod/drizzle-orm and Rust
  quinn-proto/rustls-webpki. No mass upgrade this sprint; upgrading
  Next is the single biggest lever and needs its own verified pass.
- **Secret scan deepened:** 14 patterns + entropy pass over tree
  (1,135 files) and full history added lines (484,258). Findings:
  only build-time env stubs in `apps/web/Dockerfile`/CI/compose
  (placeholder values, verified by classification, values not
  printed) and a placeholder `DATABASE_URL` credential shape.
  High-entropy quoted strings are bun.lock integrity hashes.
  gitleaks itself is not available in the VM and its download was
  not attempted after the browser-download timeout; rerun gitleaks
  in CI before public release. Limit stands.
