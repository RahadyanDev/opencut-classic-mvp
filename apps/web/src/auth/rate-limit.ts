import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { isRedisConfigured, webEnv } from "@/env/web";

// Rate limiting only exists when Upstash Redis is configured. In
// local-first mode there is no Redis and requests are not limited by
// an external service.
const baseRateLimit = isRedisConfigured
	? new Ratelimit({
			redis: new Redis({
				url: webEnv.UPSTASH_REDIS_REST_URL as string,
				token: webEnv.UPSTASH_REDIS_REST_TOKEN as string,
			}),
			limiter: Ratelimit.slidingWindow(100, "1 m"), // 100 requests per minute
			analytics: false,
			prefix: "rate-limit",
		})
	: null;

export async function checkRateLimit({ request }: { request: Request }) {
	if (!baseRateLimit) {
		return { success: true, limited: false };
	}
	const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
	const { success } = await baseRateLimit.limit(ip);
	return { success, limited: !success };
}
