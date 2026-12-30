# opencut-classic-mvp (unofficial fork)

> **Unofficial fork — not affiliated with OpenCut or CapCut.** This
> repository is an independent fork of the archived
> [OpenCut classic](https://github.com/OpenCut-app/opencut-classic)
> codebase (pinned at commit `cf5e79e919144200294fb9fed22a222592a0aeea`,
> MIT-licensed; see `LICENSE`). The OpenCut name and logo belong to
> their owners. Upstream sponsor logos and marketing images have been
> removed and brand assets replaced with placeholders; final branding
> for this project is deferred and will replace the placeholders before
> any public release.

Direction: a free, open-source, web-first, local-first short-form video
editor with no mandatory account and no watermark/paywall on basic
features, built first for Indonesian creators.

Current status: foundation gates in progress (secret scan, license
inventory, baseline build, browser smoke test, CI). Nothing here is a
release yet, and feature claims are unverified until the evidence table
says otherwise. See `docs/fork-decision.md`, `docs/mvp-checklist.md`,
`docs/claim-evidence.md`, `docs/baseline-build.md`,
`docs/license-inventory.md`, and `docs/network-and-storage.md`.

Local testing only for now: there is no deployment or hosted demo.

## Project structure

- `apps/web/`: Next.js web application (the MVP target)
- `rust/`: platform-agnostic core and WASM bindings inherited from
  upstream; the web app currently uses the published `opencut-wasm`
  package
- `docs/`: fork decision, gates, evidence, and subsystem notes

The inherited `apps/desktop/` tree is upstream's unfinished desktop
shell; it is out of scope for the MVP and not built or tested here.

## Local setup

Prerequisite: [Bun](https://bun.sh/docs/installation) (the repo pins
`bun@1.2.18` in `packageManager`).

```bash
cp apps/web/.env.example apps/web/.env.local
bun install --frozen-lockfile
bun dev:web
```

The app runs at <http://localhost:3000>. The `.env.example` values are
placeholders. The editor core is local-first; some inherited features
(auth, database, Redis, sound search, CMS/blog) need external services
and are unverified — see `docs/network-and-storage.md` for exactly
which code paths call the network. Docker Compose files are inherited
from upstream for those optional services; they are not required for
frontend work and self-hosting is not a supported path yet.

Production build check:

```bash
bun run build:web
```

## Privacy, stated precisely

Project media is processed in the browser, but "your videos stay on
your device" is a claim under verification, not a promise yet:
auto-caption downloads a Whisper model from Hugging Face, editor fonts
load from Google Fonts, and inherited auth/CMS/sound features call
their services when configured. The full record is in
`docs/network-and-storage.md`; the claim table is in
`docs/claim-evidence.md`.

## Contributing

This fork is in its foundation phase with a small, directed team;
there is no open contribution process yet. The upstream contributing
guide does not apply here.

## License

Code: [MIT](LICENSE), copyright the OpenCut contributors; keep the
notice in all copies. Bundled assets and runtime-downloaded models
have their own licenses — see `docs/license-inventory.md` (including
flag-icons MIT attribution in `apps/web/public/flags/`).
