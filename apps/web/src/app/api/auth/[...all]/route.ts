import { auth } from "@/auth/server";
import { toNextJsHandler } from "better-auth/next-js";

function disabled() {
	return Response.json(
		{
			error:
				"Accounts are disabled in this local-first build. Projects are stored on this device; no sign-in is required.",
		},
		{ status: 503 },
	);
}

const handler = auth ? toNextJsHandler(auth) : null;

export const POST = handler ? handler.POST : disabled;
export const GET = handler ? handler.GET : disabled;
