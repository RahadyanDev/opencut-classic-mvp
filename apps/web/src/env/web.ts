import { z } from "zod";

// Local-first v1: every server integration is optional. The editor must
// build and serve with zero configuration; features that need auth, a
// database, Redis, a CMS, or a third-party API degrade honestly (503 /
// empty results) until their variables are explicitly provided.
// See docs/network-and-storage.md.
const optionalUrl = z
	.string()
	.optional()
	.transform((value) => (value ? value : undefined))
	.pipe(z.url().optional());

const optionalString = z
	.string()
	.optional()
	.transform((value) => (value ? value : undefined));

const webEnvSchema = z.object({
	// Node
	NODE_ENV: z
		.enum(["development", "production", "test"])
		.default("development"),
	ANALYZE: z.string().optional(),
	NEXT_RUNTIME: z.enum(["nodejs", "edge"]).optional(),

	// Public
	NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
	NEXT_PUBLIC_MARBLE_API_URL: optionalUrl,

	// Server (all optional for local-first startup)
	DATABASE_URL: optionalString.refine(
		(url) =>
			url === undefined ||
			url.startsWith("postgres://") ||
			url.startsWith("postgresql://"),
		"DATABASE_URL must be a postgres:// or postgresql:// URL",
	),
	BETTER_AUTH_SECRET: optionalString,
	UPSTASH_REDIS_REST_URL: optionalUrl,
	UPSTASH_REDIS_REST_TOKEN: optionalString,
	MARBLE_WORKSPACE_KEY: optionalString,
	// Freesound is opt-in only: keys alone do not enable it, because
	// per-item CC attribution must be honored before offering it.
	FREESOUND_ENABLED: z
		.string()
		.optional()
		.transform((value) => value === "true"),
	FREESOUND_CLIENT_ID: optionalString,
	FREESOUND_API_KEY: optionalString,
});

export type WebEnv = z.infer<typeof webEnvSchema>;

export const webEnv = webEnvSchema.parse(process.env);

/** Auth needs both a database and a secret; otherwise it stays off. */
export const isAuthConfigured = Boolean(
	webEnv.DATABASE_URL && webEnv.BETTER_AUTH_SECRET,
);

export const isDatabaseConfigured = Boolean(webEnv.DATABASE_URL);

export const isRedisConfigured = Boolean(
	webEnv.UPSTASH_REDIS_REST_URL && webEnv.UPSTASH_REDIS_REST_TOKEN,
);

/** Sound search is off unless explicitly enabled with API keys. */
export const isFreesoundEnabled = Boolean(
	webEnv.FREESOUND_ENABLED &&
		webEnv.FREESOUND_CLIENT_ID &&
		webEnv.FREESOUND_API_KEY,
);
