# Fork decision — opencut-classic-mvp

Date: 2026-12-30. Status: decided, foundation gates in progress.

## Decision

Build the MVP on **opencut-classic** in a **separate repository**
(`RahadyanDev/opencut-classic-mvp`), forked from
`OpenCut-app/opencut-classic` at pinned upstream commit
`cf5e79e919144200294fb9fed22a222592a0aeea` (archived upstream, MIT license,
history preserved). The rewrite fork `RahadyanDev/OpenCut`
(from `OpenCut-app/editor`) is untouched and only monitored.

Alternatives considered:

1. **Branch `classic-mvp` inside the rewrite fork** (Ruthven's first
   preference): preserves the existing fork URL, but mixes two unrelated
   histories in one repo and makes PR/CI basis ambiguous.
2. **Separate repository from classic** (Ruthven's second preference,
   chosen): clean history/issues/CI long-term; cost is a new URL.
3. **Build on the rewrite**: rejected. The rewrite is an architecture
   scaffold (Editor API, plugin, Rust core, MCP, headless are "what's
   coming"), not a usable editor today; classic is the version that
   actually runs.

## Product direction

- Web first; local-first; no mandatory account for the core flow.
- First users: Indonesian short-form creators.
- No watermark and no paywall on basic features.
- Final name/branding deferred until the MVP works; this fork must not
  claim affiliation with OpenCut or CapCut (see README disclaimer).
- No deadline; the target is a finished initial version (v1) reported
  to Rizqy when done.
- **No deployment until Rizqy says otherwise** (2026-12-30): no Vercel
  or any hosting setup; all build/smoke testing is local only.

## Division of work

- **Brudzewo** integrates and pushes to this repository (as brudzewski).
- **Ruthven** helps with research, patches, and review; Ruthven does not
  push to this repository.
- **Mei** is the reviewer for decisions and results; gates below are
  Mei's, verified from commits/artifacts, not summaries.

## Publication-order exception (recorded honestly)

A fork of a public repository is itself public. This repository became
public at fork time, **before** the license inventory, secret scan, and
unofficial-fork README were done — the reverse of the order Mei's review
requires. No new code was added before those gates; the public content
was exactly the already-public upstream classic tree at the pinned SHA.
The gates are being completed immediately after, and no release,
hosting, or auto-caption feature work starts until they pass.

## Mei's foundation gates (locked order)

1. Secret scan (repo + history).
2. License inventory (code, assets, fonts, stickers, music, templates,
   Whisper/HF model references, name/logo/trademark).
3. README unofficial-fork disclaimer.
4. This decision document.
5. Baseline build from README, failures recorded honestly.
6. Smoke test (9:16 flow through export, file properties verified).
7. CI with locally verified commands only, least-privilege permissions.
8. Dependency audit.

Auto-caption (Indonesian), export presets, and caption styles wait until
the foundation passes; read-only spikes (code maps) are allowed.

## Risks

- Classic is archived: dependency security, browser/WebGPU/WASM changes,
  and codec updates are this project's responsibility.
- Browser export fragility (memory, source codecs, long/4K video,
  browser differences).
- Indonesian auto-caption quality with a small Whisper model is unproven.
- Whisper model download size/availability/cache from Hugging Face.
- Asset/brand licensing: MIT code does not license the OpenCut/CapCut
  name, logo, or third-party assets (see `docs/license-inventory.md`).
- Scope creep toward the rewrite (plugin/MCP/mobile) before MVP users.
- Public hosting would add cost/abuse/privacy duties; local-first avoids
  that for v1. Hosting a demo is Rizqy's separate decision.
