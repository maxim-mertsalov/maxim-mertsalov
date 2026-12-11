import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "admin_session";
export const OAUTH_STATE_COOKIE_NAME = "github_oauth_state";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export type AdminSession = {
  githubId: string;
  login: string;
  name: string;
  avatarUrl: string;
};

export function isAuthConfigured(): boolean {
  return Boolean(
    process.env.GITHUB_CLIENT_ID?.trim() &&
      process.env.GITHUB_CLIENT_SECRET?.trim() &&
      process.env.ADMIN_GITHUB_ID?.trim() &&
      process.env.SESSION_SECRET?.trim()
  );
}

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new Error("SESSION_SECRET must be at least 16 characters");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(session: AdminSession): Promise<string> {
  return new SignJWT({
    githubId: session.githubId,
    login: session.login,
    name: session.name,
    avatarUrl: session.avatarUrl,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<AdminSession | null> {
  try {
    const allowedId = process.env.ADMIN_GITHUB_ID?.trim();
    if (!allowedId) return null;

    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.githubId !== "string" ||
      payload.githubId !== allowedId ||
      typeof payload.login !== "string"
    ) {
      return null;
    }

    return {
      githubId: payload.githubId,
      login: payload.login,
      name: typeof payload.name === "string" ? payload.name : payload.login,
      avatarUrl: typeof payload.avatarUrl === "string" ? payload.avatarUrl : "",
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isAuthConfigured()) return null;

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  return verifySessionToken(token);
}

export function getSessionCookieOptions(maxAge = SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
