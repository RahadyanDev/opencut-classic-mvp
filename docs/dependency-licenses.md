# Dependency license report

Date: 2026-12-31. Method: local scan, no network license service.
This is an inventory, not legal advice.

## npm (996 package.json files in the Bun store)

Scanned `node_modules/.bun/**/package.json` `license` fields after
`bun install` at this commit. Limit: the Bun store can contain stale
entries from earlier installs (e.g. `botid`, removed in sprint 2, is
no longer in `bun.lock` but still in the local store), so counts are
an upper bound of the shipped tree, not an exact lockfile census.

| License | Count |
|---|---|
| MIT | 742 |
| Apache-2.0 | 144 |
| ISC | 41 |
| BSD-3-Clause | 22 |
| BlueOak-1.0.0 | 14 |
| BSD-2-Clause | 12 |
| MPL-2.0 | 5 |
| MIT OR Apache-2.0 | 3 |
| LGPL-3.0-or-later | 3 |
| CC0-1.0 | 2 |
| Unlicense / 0BSD / CC-BY-4.0 / Python-2.0 / (MIT OR CC0-1.0) / LGPL-2.1 | 1 each |
| UNKNOWN (no license field) | 2 |

Flagged:

- **MPL-2.0**: `lightningcss` (+ platform binaries), `axe-core`,
  `mediabunny`. File-level copyleft; using them as libraries is
  normally fine, modifications to their files would need MPL terms.
  We do not modify them.
- **LGPL**: `soundtouchjs` (LGPL-2.1), `@img/sharp-libvips-*`
  (LGPL-3.0-or-later, native libvips binaries via sharp). Dynamic/
  separate-library use; keep notices, do not statically absorb.
- **UNKNOWN field**: `botid` (stale store entry, not in lockfile) and
  `@better-fetch/fetch` — the latter ships an MIT `LICENSE` file in
  the package, so it is MIT in substance; only the package.json field
  is missing.
- **CC-BY-4.0** (1 package): attribution required; identify and
  attribute before release if it ships in the bundle.

## Cargo (285 crates in the local registry cache)

Scanned `~/.cargo/registry/src/*/*/Cargo.toml` `[package] license`.
Limit: the cache covers crates fetched for local builds (285), while
`Cargo.lock` lists 763 entries across all platforms/features; the
unscanned remainder needs a CI `cargo-license` run for a full census.

| License | Count |
|---|---|
| MIT OR Apache-2.0 | 121 |
| MIT | 61 |
| Apache-2.0 OR MIT | 33 |
| Unicode-3.0 | 18 |
| Apache-2.0 | 13 |
| MIT/Apache-2.0 | 7 |
| MIT OR Apache-2.0 OR Zlib | 5 |
| Apache-2.0 WITH LLVM-exception OR Apache-2.0 OR MIT | 4 |
| Unlicense OR MIT | 3 |
| BSD-3-Clause | 2 |
| other permissive combos (Zlib/BSD/MIT/Apache) | 17 |
| UNKNOWN | 0 |

No GPL/MPL/EPL/CDDL found in the scanned Cargo set.

## Before public release

1. Re-run as an exact lockfile census in CI (`license-checker` for
   npm, `cargo-license` for Cargo) and diff against this report.
2. Attribute the CC-BY-4.0 package and the LGPL/MPL libraries in an
   about/notices page.
3. Confirm `soundtouchjs` LGPL obligations for the shipped bundle
   form (separate chunk vs inlined).
