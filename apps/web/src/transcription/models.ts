import type {
	TranscriptionModel,
	TranscriptionModelId,
} from "./types";

// Pinned model artifacts (verified against the Hugging Face API on
// 2026-12-30; file sizes + sha256 of the q4 ONNX files are recorded in
// docs/license-inventory.md). The worker passes `revision` to the
// pipeline so the browser never silently downloads a different model.
// Upstream "whisper-medium" pointed at onnx-community/whisper-medium,
// which does not exist; it was removed instead of guessing a repo.
export const TRANSCRIPTION_MODELS: TranscriptionModel[] = [
	{
		id: "whisper-tiny",
		name: "Tiny",
		huggingFaceId: "onnx-community/whisper-tiny",
		description: "Fastest, lower accuracy",
		revision: "ff4177021cc41f7db950912b73ea4fdf7d01d8e7",
		downloadBytes: 100_135_965,
		license: "Apache-2.0 (OpenAI model card); conversion declares none",
	},
	{
		id: "whisper-small",
		name: "Small",
		huggingFaceId: "onnx-community/whisper-small",
		description: "Good balance of speed and accuracy",
		revision: "36050c46d777d46dc4b5f43f6d90574fc38f8732",
		downloadBytes: 303_733_134,
		license: "Apache-2.0 (OpenAI model card); conversion declares none",
	},
	{
		id: "whisper-large-v3-turbo",
		name: "Large v3 Turbo",
		huggingFaceId: "onnx-community/whisper-large-v3-turbo",
		description: "Best accuracy, requires WebGPU for good performance",
		revision: "20ccdf3fb3c2a33b7f66a4da0ce50b4b1c2db0c0",
		downloadBytes: 763_481_386,
		license: "MIT (conversion repo card)",
	},
];

export const DEFAULT_TRANSCRIPTION_MODEL: TranscriptionModelId =
	"whisper-small";

export function getDefaultTranscriptionModel(): TranscriptionModel {
	const model = TRANSCRIPTION_MODELS.find(
		(candidate) => candidate.id === DEFAULT_TRANSCRIPTION_MODEL,
	);
	if (!model) {
		throw new Error(`Unknown model: ${DEFAULT_TRANSCRIPTION_MODEL}`);
	}
	return model;
}
