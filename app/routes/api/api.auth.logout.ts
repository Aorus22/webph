import type { ActionFunctionArgs } from "react-router";
import { destroySessionCookie } from "~/lib/server/auth";

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== "POST") {
    return Response.json({ ok: false, error: "Method not allowed" }, { status: 405 });
  }

  return Response.json(
    { ok: true },
    { headers: { "Set-Cookie": destroySessionCookie() } },
  );
}