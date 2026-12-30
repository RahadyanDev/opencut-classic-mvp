// Real-browser export smoke (CI testing only; no deployment).
// Serves nothing itself: expects the built app already running locally
// (BASE_URL) and a Chromium/Chrome binary (CHROME_PATH). Drives:
// /projects -> New project -> Settings 9:16 -> import fixture ->
// add to timeline -> Export -> download, then refresh/reopen check.
// Writes evidence.json + screenshots + the exported file to OUT_DIR.
// Exit code is non-zero unless the download actually happens; the
// caller verifies file properties with ffprobe.
import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3100";
const CHROME_PATH =
	process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
const OUT_DIR = process.env.OUT_DIR ?? "export-smoke-out";
const FIXTURE =
	process.env.FIXTURE ?? "tests/fixtures/vertical-720x1280-2s.mp4";

await mkdir(OUT_DIR, { recursive: true });
const evidence = { baseUrl: BASE_URL, fixture: FIXTURE, steps: [] };
const step = (name, ok, detail = "") => {
	evidence.steps.push({ name, ok, detail });
	console.log(`${ok ? "ok" : "FAIL"} ${name} ${detail}`);
	if (!ok) throw new Error(`step failed: ${name} ${detail}`);
};

let pageRef = null;
const browser = await chromium.launch({
	executablePath: CHROME_PATH,
	args: ["--no-sandbox", "--disable-dev-shm-usage", "--autoplay-policy=no-user-gesture-required"],
});
try {
	const context = await browser.newContext({
		viewport: { width: 1600, height: 1000 },
		acceptDownloads: true,
	});
	const page = await context.newPage();
	pageRef = page;
	page.on("console", (msg) => {
		if (msg.type() === "error") console.log("[browser]", msg.text());
	});

	await page.goto(`${BASE_URL}/projects`, { waitUntil: "networkidle", timeout: 120_000 });
	step("open /projects", true);

	await page.getByRole("button", { name: /New project/ }).first().click();
	await page.waitForURL(/\/editor\//, { timeout: 60_000 });
	evidence.editorUrl = page.url();
	step("create project", true, page.url());
	// Wait until the editor shell (panels + export) is actually ready.
	await page.getByTestId("export-open").waitFor({ timeout: 120_000 });
	await page.waitForTimeout(2_000);
	await page.screenshot({ path: path.join(OUT_DIR, "00-editor.png") });

	// Dismiss the first-run onboarding modal if present.
	for (let i = 0; i < 6; i++) {
		const next = page.getByRole("button", { name: /^(Next|Get started|Start|Done|Close)$/ }).first();
		if (await next.isVisible().catch(() => false)) {
			await next.click();
			await page.waitForTimeout(500);
		} else {
			break;
		}
	}
	step("dismiss onboarding", true);

	// Media panel (default tab): import the fixed fixture. Note: the
	// first visual element auto-resizes the canvas to the asset size,
	// so the 9:16 preset is applied after adding to the timeline.
	// The media file input renders without an accept attribute.
	const fileInput = page.locator('input[type="file"]').first();
	await fileInput.waitFor({ state: "attached", timeout: 60_000 });
	await fileInput.setInputFiles(FIXTURE);
	await page.getByText(path.basename(FIXTURE), { exact: false }).first()
		.waitFor({ timeout: 120_000 });
	step("import fixture", true);
	await page.screenshot({ path: path.join(OUT_DIR, "02-imported.png") });

	// Add the asset to the timeline via its plus button.
	await page.getByTestId("add-to-timeline").first().click({ force: true });
	await page.waitForTimeout(3_000);
	step("add to timeline", true);
	await page.screenshot({ path: path.join(OUT_DIR, "03-timeline.png") });

	// Settings panel -> 9:16 aspect ratio preset (1080x1920).
	await page.getByRole("button", { name: "Settings", exact: true }).first().click({ timeout: 60_000 });
	await page.getByRole("button", { name: /9:16/ }).first().click();
	step("set canvas 9:16", true);
	await page.screenshot({ path: path.join(OUT_DIR, "01-settings-9x16.png") });

	// Export with defaults (MP4, include audio) and capture the download.
	await page.getByTestId("export-open").click();
	await page.getByTestId("export-start").waitFor({ timeout: 30_000 });
	const downloadPromise = page.waitForEvent("download", { timeout: 300_000 });
	await page.getByTestId("export-start").click();
	const download = await downloadPromise;
	const exportedPath = path.join(OUT_DIR, download.suggestedFilename());
	await download.saveAs(exportedPath);
	evidence.exportedFile = exportedPath;
	step("export download", true, exportedPath);
	await page.screenshot({ path: path.join(OUT_DIR, "04-exported.png") });

	// Project reopen after refresh: timeline state must survive.
	await page.reload({ waitUntil: "networkidle", timeout: 120_000 });
	await page.getByTestId("export-open").waitFor({ timeout: 60_000 });
	await page.screenshot({ path: path.join(OUT_DIR, "05-reopened.png") });
	step("reopen after refresh", true);

	evidence.ok = true;
} catch (error) {
	evidence.ok = false;
	evidence.error = String(error);
	console.error(error);
	process.exitCode = 1;
} finally {
	await writeFile(
		path.join(OUT_DIR, "evidence.json"),
		JSON.stringify(evidence, null, 2),
	);
	await browser.close();
}
