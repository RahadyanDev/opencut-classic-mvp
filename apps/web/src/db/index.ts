import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { webEnv } from "@/env/web";

type Db = ReturnType<typeof drizzle<typeof schema>>;

let _db: Db | null = null;

function getDb(): Db {
	if (!_db) {
		if (!webEnv.DATABASE_URL) {
			throw new Error(
				"DATABASE_URL is not configured; database features are disabled in local-first mode",
			);
		}
		const client = postgres(webEnv.DATABASE_URL);
		_db = drizzle(client, { schema });
	}
	return _db;
}

// Lazy proxy: importing this module must not require DATABASE_URL, so the
// local-first editor builds and serves with zero configuration. The
// connection is only created when a database feature is actually used.
export const db: Db = new Proxy({} as Db, {
	get(_target, prop, receiver) {
		const real = getDb();
		const value = Reflect.get(real as object, prop, receiver);
		return typeof value === "function" ? value.bind(real) : value;
	},
});

export * from "./schema";
