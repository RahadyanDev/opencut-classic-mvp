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
| Project save/reopen locally, no account | README privacy claim | Unverified | Needs refresh/reopen test; note auth/DB code exists (`better-auth`, drizzle, Upstash) — core flow must be proven account-free |
| Videos stay on device (no upload) | README | Unverified | Needs network/storage audit; model download + Freesound + Marble API are network calls to document |
| Clean build from README (`bun install`, `bun run build:web`) | README | Proven after 5 minimal fixes (upstream did not build as-is) | `docs/baseline-build.md` 2026-12-30 |
| P0 effort 19–43 person-days / 3–6 weeks | Audit estimate | Unverified | Re-estimate after baseline + smoke test |
| Small Whisper model is good enough for Indonesian | Assumption | Unverified | Fixture protocol in Ruthven's prep doc; target WER ≤15/100 on clean fixture |
