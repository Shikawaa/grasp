import { NextResponse, type NextRequest } from "next/server";
import type { NeonAuth } from "@neondatabase/auth/next/server";
import { getAuth } from "@/lib/auth/server";
import { hasAuthEnv } from "@/lib/env";
import { isAuthConfigurationError } from "@/lib/env-validation";
import { publicLocaleHeader } from "@/lib/i18n/config";

const publicPaths = new Set([
  "/styleguide",
  "/sign-up",
  "/reset-password",
  "/opengraph-image",
  "/opengraph-image/fr",
  "/opengraph-image/en",
]);
const visitorPaths = new Set(["/welcome", "/sign-in", "/demo"]);
let authenticate: ReturnType<NeonAuth["middleware"]> | undefined;

function getAuthenticate() {
  authenticate ??= getAuth().middleware({ loginUrl: "/sign-in" });
  return authenticate;
}

function isSignInRedirect(response: NextResponse): boolean {
  const location = response.headers.get("location");
  if (!location) return false;
  return new URL(location, "http://localhost").pathname === "/sign-in";
}

function copyAuthCookies(source: NextResponse, target: NextResponse): NextResponse {
  for (const cookie of source.cookies.getAll()) {
    target.cookies.set(cookie);
  }
  return target;
}

function visitorRequest(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set(publicLocaleHeader, "1");
  return { request: { headers } };
}

function welcome(request: NextRequest) {
  return NextResponse.rewrite(new URL("/welcome", request.url), visitorRequest(request));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/preview-memory") {
    return process.env.GRASP_LOT6_PREVIEW === "1"
      ? NextResponse.next()
      : new NextResponse(null, { status: 404 });
  }

  if (visitorPaths.has(pathname)) return NextResponse.next(visitorRequest(request));

  if (pathname.startsWith("/api/auth") || pathname === "/api/cron/generation" || publicPaths.has(pathname)) {
    return NextResponse.next();
  }

  if (pathname === "/" && !hasAuthEnv()) {
    return welcome(request);
  }

  let authResponse: NextResponse;
  try {
    authResponse = await getAuthenticate()(request);
  } catch (error) {
    if (isAuthConfigurationError(error)) console.error(error.message);
    if (pathname === "/") {
      return welcome(request);
    }
    if (pathname.startsWith("/api/")) {
      return new NextResponse(null, { status: 401 });
    }
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (pathname === "/" && isSignInRedirect(authResponse)) {
    return copyAuthCookies(authResponse, welcome(request));
  }

  if (pathname.startsWith("/api/") && isSignInRedirect(authResponse)) {
    return copyAuthCookies(
      authResponse,
      new NextResponse(null, { status: 401 }),
    );
  }

  return authResponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
