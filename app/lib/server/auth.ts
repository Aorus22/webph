import bcrypt from "bcryptjs";
import * as jose from "jose";

export const SESSION_COOKIE_NAME = "biochest_session";
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours in seconds

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET is not set in environment variables");
  }
  return new TextEncoder().encode(secret);
}

export async function signToken(payload: { userId: string; username: string; role: string }): Promise<string> {
  const key = getSecretKey();
  return new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("8h")
    .setIssuedAt()
    .sign(key);
}

export async function verifyToken(token: string): Promise<{ userId: string; username: string; role: string } | null> {
  try {
    const key = getSecretKey();
    const { payload } = await jose.jwtVerify(token, key);
    return payload as { userId: string; username: string; role: string };
  } catch (error) {
    return null;
  }
}

export async function getSessionUser(request: Request): Promise<{ userId: string; username: string; role: string } | null> {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split("; ");
  const sessionCookie = cookies.find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`));
  if (!sessionCookie) return null;

  const token = sessionCookie.split("=")[1];
  if (!token) return null;

  return verifyToken(token);
}

export function createSessionCookie(token: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=${token}; HttpOnly; Path=/; Max-Age=${SESSION_MAX_AGE}; SameSite=Lax${secure}`;
}

export function destroySessionCookie(): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}