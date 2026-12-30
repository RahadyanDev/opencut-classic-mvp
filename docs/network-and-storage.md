# Network calls, telemetry, storage — what the code actually does

Date: 2026-12-30. Method: source grep for `fetch(`, external URLs,
analytics SDKs, env schema, and storage adapters, at foundation commit
`68eebf8` plus this sprint's changes. Local testing only; no deployment.

## Telemetry / analytics

- **Removed this sprint:** upstream loaded Databuddy analytics
  (`cdn.databuddy.cc/databuddy.js`, error tracking on) in
  `app/layout.tsx` on every page in production, plus Vercel BotID
  (`botid` client + `withBotId` config, protecting a placeholder route)
  and a dev-only react-scan script from unpkg. All three are gone;
  the `botid` dependency was removed. There is now **no analytics or
  telemetry SDK in the app code**.
- Next.js itself prints a telemetry notice at build time; that is the
  framework's opt-out-able build telemetry, not app runtime tracking.
  Set `NEXT_TELEMETRY_DISABLED=1` in CI/release builds to silence it.

## Network calls in code paths

| Call | Where | When | Required for core editor? |
|---|---|---|---|
| Whisper model download from Hugging Face (`onnx-community/whisper-*` via `@huggingface/transformers`) | `services/transcription/worker.ts` | First auto-caption use per model; cached by the browser afterwards | No — only for captions; download size must be shown in UI before it starts |
| Google Fonts CSS + font files (`fonts.googleapis.com`) | `fonts/google-fonts.ts` (`loadFullFont`) | When a picker font is applied; atlas previews are local files | No — system fonts work offline |
| Freesound search proxy (`freesound.org` API, server route) | `app/api/sounds/search/route.ts` | Sound search, needs `FREESOUND_CLIENT_ID`/`FREESOUND_API_KEY` | No — feature stays off without keys; per-item CC attribution required before release |
| Marble CMS API (`api.marblecms.com`, `NEXT_PUBLIC_MARBLE_API_URL`, `MARBLE_WORKSPACE_KEY`) | blog/changelog content | Marketing/blog pages | No |
| Better Auth + Postgres (`DATABASE_URL`, `BETTER_AUTH_SECRET`) | `app/api/auth/*`, `auth/` | Sign-in/account features | No for local projects (to be proven by smoke test); env vars are still required by the zod schema at startup, so placeholder values are used locally |
| Upstash Redis REST (`UPSTASH_REDIS_REST_URL/TOKEN`) | auth rate limiting | Auth endpoints | No for local projects; placeholder values locally |
| GitHub API (`api.github.com`) | contributors page | Marketing page | No |
| Brandfetch/icon CDNs in `next.config.ts` remotePatterns | image optimization allowlist | Only if such images are referenced | No |
| Feedback endpoint | `app/api/feedback` | Feedback form submit | No |

Env reality: `src/env/web.ts` zod-parses **all** of `DATABASE_URL`,
`BETTER_AUTH_SECRET`, `UPSTASH_REDIS_REST_URL/TOKEN`,
`NEXT_PUBLIC_MARBLE_API_URL`, `MARBLE_WORKSPACE_KEY`,
`FREESOUND_CLIENT_ID/API_KEY` at startup. The app therefore does not
yet run with zero configuration; local runs use placeholder values
from `.env.example`. Making these optional for a local-first v1 is
recorded work, not done yet.

## Storage (local)

- Projects: IndexedDB (`services/storage/indexeddb-adapter.ts`,
  database `video-editor-projects`) with versioned migrations.
- Media files: OPFS (`services/storage/opfs-adapter.ts`,
  `navigator.storage.getDirectory()`).
- No project/media upload code path was found in the editor core;
  the network table above is the complete list found by grep.
  This is a code-reading result, **not** yet a browser-observed
  network trace — that evidence belongs to the real-browser smoke
  test, which is still blocked (see `docs/baseline-build.md`).
