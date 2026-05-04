import { getSessionUser } from "~/lib/server/auth";

type AuthUser = { userId: string; username: string; role: string };

/**
 * Returns the authenticated user or throws a redirect to /login.
 * Use in route loaders (page routes) — redirects unauthenticated users.
 */
export async function requireAuth(request: Request): Promise<AuthUser> {
  const user = await getSessionUser(request);
  if (!user) {
    throw new Response(null, {
      status: 302,
      headers: { Location: "/login" },
    });
  }
  return user;
}

/**
 * Returns the authenticated user or throws a 401 JSON response.
 * Use in API routes — returns proper 401 for unauthenticated requests.
 */
export async function requireAuthApi(request: Request): Promise<AuthUser> {
  const user = await getSessionUser(request);
  if (!user) {
    throw Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  return user;
}

/**
 * Requires authenticated user with role "admin".
 * Throws redirect to /login if not authenticated, 403 if not admin.
 */
export async function requireAdmin(request: Request): Promise<AuthUser> {
  const user = await requireAuth(request);
  if (user.role !== "admin") {
    throw new Response("Forbidden", { status: 403 });
  }
  return user;
}