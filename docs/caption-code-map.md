# Caption code map (read-only spike)

Date: 2026-12-30, at upstream classic `cf5e79e9`. Collected for Ruthven's
Indonesian auto-caption patch plan. No caption feature code was changed;
per Mei's gates, patching waits until the foundation passes.

## The four layers

1. **UI panel** — `apps/web/src/subtitles/components/assets-view.tsx`
   imports `TRANSCRIPTION_LANGUAGES` and renders the language/model
   choices. (Also referenced from editor assets panel files.)
2. **Language list / type** — `apps/web/src/transcription/languages.ts`
   defines `LANGUAGES` with exactly 9 codes: `en, es, it, fr, de, pt,
   ru, ja, zh`. **`id` (Bahasa Indonesia) is not present.**
   `LanguageCode` is derived from this list, so the type also rejects
   `id` today. `supported-languages.ts` re-exports it as
   `TRANSCRIPTION_LANGUAGES`.
3. **Worker payload** — `apps/web/src/services/transcription/service.ts`
   defaults `language = "auto"` and posts `{ type: "transcribe", audio,
   language }` to the worker; `worker.ts` types it as
   `{ type: "transcribe"; audio: Float32Array; language: string }`.
   The language value is forwarded, not dropped.
4. **Whisper pipeline call** — `apps/web/src/services/transcription/worker.ts`:
   `pipeline("automatic-speech-recognition", modelId, { dtype: "q4",
   device: "auto", progress_callback })` from `@huggingface/transformers`,
   then `transcriber(audio, { chunk_length_s, stride_length_s,
   language: language === "auto" ? undefined : language,
   return_timestamps: true })`. Auto-detect correctly passes `undefined`
   (not forced `en`). No explicit `task` option is set, so the library
   default (transcribe) applies — Ruthven's patch should pin
   `task: "transcribe"` explicitly if the library accepts it.

## Models

`apps/web/src/transcription/models.ts`: `onnx-community/whisper-tiny`,
`whisper-small` (default), `whisper-medium`, `whisper-large-v3-turbo`,
downloaded from Hugging Face at runtime. Types in
`apps/web/src/transcription/types.ts`; caption segment shaping in
`caption.ts` / `caption-defaults.ts`; audio prep in `audio.ts`.

## Patch implication for Ruthven

The minimal patch is layer 2 only — add `{ code: "id", name: "Bahasa
Indonesia" }` to `LANGUAGES` — because layers 3–4 already forward any
language string and handle `auto` correctly. Still required before
claiming the feature: the four proof levels from Ruthven's plan (code
trace, gated dev log, mock-pipeline unit test asserting
`language: "id"`, A/B behavior test) and the two-fixture Indonesian
protocol with WER/timing/edit-effort targets.
