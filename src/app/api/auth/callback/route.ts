import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  isAuthConfigured,
  OAUTH_STATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

type GitHubTokenResponse = {
  access_token?: string;
  error?: string;
};

type GitHubUserResponse = {
  id?: number;
  login?: string;
  name?: string | null;
  avatar_url?: string;
};

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function redirectWithError(request: NextRequest, error: string): NextResponse {
  const res = NextResponse.redirect(
    new URL(`/admin/login?error=${encodeURIComponent(error)}`, request.url)
  );
  res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
  return res;
}

export async function GET(request: NextRequest) {
  if (!isAuthConfigured()) {
    return redirectWithError(request, "not_configured");
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const storedState = request.cookies.get(OAUTH_STATE_COOKIE_NAME)?.value;

  if (!code || !state || !storedState || !safeEqual(state, storedState)) {
    return redirectWithError(request, "invalid_state");
  }

  try {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID!.trim(),
        client_secret: process.env.GITHUB_CLIENT_SECRET!.trim(),
        code,
        redirect_uri: `${request.nextUrl.origin}/api/auth/callback`,
      }),
    });

    if (!tokenRes.ok) {
      return redirectWithError(request, "oauth_failed");
    }

    const tokenJson = (await tokenRes.json()) as GitHubTokenResponse;
    if (!tokenJson.access_token) {
      return redirectWithError(request, "oauth_failed");
    }

    const userRes = await fetch("https://api.github.com/user", {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${tokenJson.access_token}`,
        "User-Agent": "maxim-mertsalov-portfolio-admin",
      },
    });

    if (!userRes.ok) {
      return redirectWithError(request, "oauth_failed");
    }

    const ghUser = (await userRes.json()) as GitHubUserResponse;
    const allowedId = process.env.ADMIN_GITHUB_ID!.trim();

    if (!ghUser.id || !ghUser.login || String(ghUser.id) !== allowedId) {
      return redirectWithError(request, "forbidden");
    }

    const token = await createSessionToken({
      githubId: String(ghUser.id),
      login: ghUser.login,
      name: ghUser.name || ghUser.login,
      avatarUrl: ghUser.avatar_url || "",
    });

    const response = NextResponse.redirect(new URL("/admin", request.url));
    response.cookies.delete(OAUTH_STATE_COOKIE_NAME);
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch {
    return redirectWithError(request, "oauth_failed");
  }
}
