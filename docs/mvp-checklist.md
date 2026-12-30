# MVP checklist

Every checked item must carry evidence: commit tested, browser + version
+ OS, fixture used, and measured result. A check without evidence counts
as untested. Severity: **blocker** stops release; **major** ships only
with the limit stated publicly; **minor** goes to backlog. P1/P2 items
(template, karaoke, extra effects, desktop/mobile, account/cloud) are
deliberately not release gates.

## Foundation gates (Mei, locked order)

- [x] 1. Secret scan of repo + history recorded (`docs/baseline-build.md`)
- [x] 2. License inventory recorded (`docs/license-inventory.md`)
- [x] 3. README unofficial-fork disclaimer
- [x] 4. `docs/fork-decision.md` with pinned upstream SHA
- [x] 5. Baseline build from README only; failures recorded honestly
- [ ] 6. Smoke test HTTP routes pass locally; 9:16 export flow unverified — Smoke test 9:16 flow through export, file properties verified
- [ ] 7. CI added (green unverified until first run); CI with locally verified commands, least-privilege
- [ ] 8. Dependency audit — blocked (registry 403), counts unknown; see docs/baseline-build.md

## P0 release gates (all must pass)

- [ ] 1. Clean clone runs the editor following the README alone; any
      extra manual step is a documentation bug.
- [ ] 2. Full flow in target browser: 9:16 project → import →
      split/trim/ripple → text → Indonesian auto-caption → music +
      volume → export Standard preset → file plays outside the browser
      with audio and captions.
- [ ] 3. Exported file properties match the preset table (resolution,
      fps, codec, duration, audio present) — verified, not assumed.
- [ ] 4. Preview = export for text, captions, and claimed transitions;
      known differences are written here as limits.
- [ ] 5. Project saves and reopens after refresh; missing media / full
      storage produce a clear warning, not silent corruption.
- [ ] 6. No watermark, no paywall on basic features, no forced account
      for the core flow.
- [ ] 7. Export cancel works and the editor stays usable afterwards;
      export errors name the cause and the way out.

## Additional reviewer criteria (Mei)

- [ ] Claim-vs-evidence table kept current (`docs/claim-evidence.md`).
- [ ] Local-first evidence: no account/upload in core flow; network,
      telemetry, model-download, and browser-storage behavior documented.
- [ ] Target browsers: Chrome desktop + Android; Firefox/Safari
      experimental until proven.
- [ ] Varied fixtures: no-audio clip, rotation metadata, VFR, large
      file; export verification complete (resolution/duration/fps/
      codec/audio).
- [ ] Save/reopen project tested from the foundation sprint, not last.
- [ ] Secret + vulnerability scan; license inventory for assets/fonts/
      stickers/models; CI permissions reviewed.
- [ ] Effort estimate (19–43 person-days) treated as unverified until
      baseline + smoke test data exists.
- [ ] Indonesian captions measured later by WER/timing/model/cache/
      fallback before any public claim.

## Known limits (fill from evidence, not hope)

- Unverified until baseline + smoke test: clean build, export
  properties, local storage behavior, caption quality.
