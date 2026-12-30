// Test preload: `opencut-wasm` is a bundler-target wasm-bindgen package.
// Under `bun test` its generated JS calls `wasm.__wbindgen_start()` on a
// namespace that was never instantiated, so any test file importing
// `@/wasm` fails to load (4 files at baseline). The browser build is
// unaffected. This mock re-implements only the pure time-math exports
// the unit tests exercise, mirroring rust/crates/time (TICKS_PER_SECOND
// = 120_000). It is test-only and never shipped.
import { mock } from "bun:test";

const TICKS = 120_000;

type Rate = { numerator: number; denominator: number };

function ticksPerFrame(rate: Rate): number | undefined {
	if (!rate || rate.numerator <= 0 || rate.denominator <= 0) return undefined;
	const tpf = (TICKS * rate.denominator) / rate.numerator;
	return Number.isInteger(tpf) ? tpf : undefined;
}

function roundToFrame({ time, rate }: { time: number; rate: Rate }) {
	const tpf = ticksPerFrame(rate);
	if (tpf === undefined) return undefined;
	return Math.round(time / tpf) * tpf;
}

mock.module("opencut-wasm", () => ({
	TICKS_PER_SECOND: () => TICKS,
	mediaTimeFromSeconds: ({ seconds }: { seconds: number }) =>
		Number.isFinite(seconds) ? Math.round(seconds * TICKS) : undefined,
	mediaTimeToSeconds: ({ time }: { time: number }) => time / TICKS,
	roundToFrame,
	snappedSeekTime: ({
		time,
		duration,
		rate,
	}: {
		time: number;
		duration: number;
		rate: Rate;
	}) => {
		const snapped = roundToFrame({ time, rate });
		if (snapped === undefined) return undefined;
		return Math.min(Math.max(snapped, 0), duration);
	},
	lastFrameTime: ({ duration, rate }: { duration: number; rate: Rate }) => {
		if (duration <= 0) return 0;
		const tpf = ticksPerFrame(rate);
		if (tpf === undefined) return undefined;
		return Math.floor((duration - 1) / tpf) * tpf;
	},
	parseTimecode: () => undefined,
	formatTimecode: () => undefined,
}));

// Test-only canvas stub: text measurement (masks/text layout) needs an
// OffscreenCanvas 2d context, which `bun test` does not provide. This
// deterministic stub approximates measureText from the font size so
// layout/snap logic can be unit-tested headlessly. It is never shipped
// and does not claim real font metrics.
if (typeof (globalThis as Record<string, unknown>).OffscreenCanvas === "undefined") {
	class StubOffscreenCanvas {
		width: number;
		height: number;
		constructor(width: number, height: number) {
			this.width = width;
			this.height = height;
		}
		getContext() {
			let font = "16px sans-serif";
			return {
				get font() {
					return font;
				},
				set font(value: string) {
					font = value;
				},
				textBaseline: "alphabetic",
				textAlign: "left",
				fillStyle: "#000",
				strokeStyle: "#000",
				lineWidth: 1,
				lineJoin: "miter",
				save() {},
				restore() {},
				beginPath() {},
				roundRect() {},
				fill() {},
				stroke() {},
				fillText() {},
				strokeText() {},
				measureText(text: string) {
					const sizeMatch = /(\d+(?:\.\d+)?)px/.exec(font);
					const fontSize = sizeMatch ? Number(sizeMatch[1]) : 16;
					const width = text.length * fontSize * 0.6;
					return {
						width,
						actualBoundingBoxLeft: 0,
						actualBoundingBoxRight: width,
						actualBoundingBoxAscent: fontSize * 0.8,
						actualBoundingBoxDescent: fontSize * 0.2,
					};
				},
			};
		}
	}
	(globalThis as Record<string, unknown>).OffscreenCanvas =
		StubOffscreenCanvas;
}
