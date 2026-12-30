import { betterAuth, type RateLimit } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { Redis } from "@upstash/redis";
import { db } from "@/db";
import { isAuthConfigured, isRedisConfigured, webEnv } from "@/env/web";

// Auth is an inherited feature that the local-first MVP does not need.
// It only exists when DATABASE_URL + BETTER_AUTH_SECRET are configured;
// otherwise the auth route answers 503 and no account is required.
function createAuth() {
	if (!isAuthConfigured) {
		return null;
	}

	const redis = isRedisConfigured
		? new Redis({
				url: webEnv.UPSTASH_REDIS_REST_URL as string,
				token: webEnv.UPSTASH_REDIS_REST_TOKEN as string,
			})
		: null;

	return betterAuth({
		database: drizzleAdapter(db, {
			provider: "pg",
			usePlural: true,
		}),
		secret: webEnv.BETTER_AUTH_SECRET as string,
		user: {
			deleteUser: {
				enabled: true,
			},
		},
		emailAndPassword: {
			enabled: true,
		},
		...(redis
			? {
					rateLimit: {
						storage: "secondary-storage" as const,
						customStorage: {
							get: async (key: string) => {
								const value = await redis.get(key);
								return value as RateLimit | undefined;
							},
							set: async (key: string, value: RateLimit) => {
								await redis.set(key, value);
							},
						},
					},
				}
			: {}),
		baseURL: webEnv.NEXT_PUBLIC_SITE_URL,
		appName: "OpenCut",
		trustedOrigins: [webEnv.NEXT_PUBLIC_SITE_URL],
	});
}

export const auth = createAuth();

export type Auth = NonNullable<typeof auth>;
