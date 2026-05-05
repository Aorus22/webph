import type { ActionFunctionArgs } from "react-router";
import { findUserByUsername } from "~/lib/server/user-db";
import { verifyPassword, signToken, createSessionCookie } from "~/lib/server/auth";

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== "POST") {
    return Response.json({ ok: false, error: "Method not allowed" }, { status: 405 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const username = typeof data.username === "string" ? data.username.trim() : "";
  const password = typeof data.password === "string" ? data.password : "";

  if (!username || !password) {
    return Response.json({ ok: false, error: "Username dan password wajib diisi" }, { status: 400 });
  }

  const user = await findUserByUsername(username);
  if (!user) {
    return Response.json({ ok: false, error: "Username atau password salah" }, { status: 401 });
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return Response.json({ ok: false, error: "Username atau password salah" }, { status: 401 });
  }

  const token = await signToken({
    userId: user.id,
    username: user.username,
    role: user.role,
  });

  return Response.json(
    {
      ok: true,
      user: { id: user.id, username: user.username, role: user.role },
    },
    { headers: { "Set-Cookie": createSessionCookie(token) } },
  );
}