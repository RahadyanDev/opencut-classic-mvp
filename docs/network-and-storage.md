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
| Freesound search proxy (`freesound.org` API, server route) | `app/api/sounds/search/route.ts` | Sound search; **off by default**, needs `FREESOUND_ENABLED=true` + keys | No — 503 when disabled; per-item CC attribution required before enabling |
| Marble CMS API (`api.marblecms.com`, `NEXT_PUBLIC_MARBLE_API_URL`, `MARBLE_WORKSPACE_KEY`) | blog/changelog content | Marketing/blog pages | No |
| Better Auth + Postgres (`DATABASE_URL`, `BETTER_AUTH_SECRET`) | `app/api/auth/*`, `auth/` | Sign-in/account features | No — disabled (503) unless both vars are set; local projects need no account |
| Upstash Redis REST (`UPSTASH_REDIS_REST_URL/TOKEN`) | auth rate limiting | Auth endpoints | No — rate limiting is skipped entirely when unset |
| GitHub API (`api.github.com`) | contributors page | Marketing page | No |
| Brandfetch/icon CDNs in `next.config.ts` remotePatterns | image optimization allowlist | Only if such images are referenced | No |
| Feedback endpoint | `app/api/feedback` | Feedback form submit | No |

Env reality (updated 2026-12-31): **all server variables are
optional.** `src/env/web.ts` parses them as optional and exports
feature flags (`isAuthConfigured`, `isDatabaseConfigured`,
`isRedisConfigured`, `isFreesoundEnabled`). Verified zero-config:
production build passes with no `.env.local` and no placeholders,
and locally `/`, `/projects`, `/api/health` return 200 while
`/api/auth/*`, `/api/feedback`, and `/api/sounds/search` return an
honest 503 explaining the feature is disabled in the local-first
build. Inherited auth/CMS/sound features are therefore **disabled by
default** in the MVP; the bundled Marble workspace-key fallback was
also removed. Freesound additionally requires explicit
`FREESOUND_ENABLED=true` (keys alone do not enable it).
Google Fonts loading remains a declared, opt-in network call (only
when a picker font is applied); self-hosting is the pre-release fix.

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
