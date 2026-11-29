import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";
import { detectLangFromHeader } from "@/lib/i18n";

const AUTH_PATHS = ['/login', '/register', '/forgot-password', '/reset-password'];

function detectLang(req: NextRequest): string {
  return detectLangFromHeader(req.headers.get("accept-language") ?? "");
}

// A multipart body without a boundary can't be parsed. Next.js treats a
// multipart POST to a page as a possible Server Action and hands it to
// undici's FormData parser, which throws "Failed to parse body as FormData".
// Browsers always set the boundary, so only malformed clients (mostly
// scanners probing RSC endpoints) send this: refuse it here instead of
// letting it reach the renderer and surface as an error.
function isMalformedMultipart(req: NextRequest): boolean {
  if (req.method !== "POST") return false;
  const contentType = req.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.startsWith("multipart/form-data")) return false;
  return !/;\s*boundary=("[^"]+"|[^\s;]+)/.test(contentType);
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (isMalformedMultipart(req)) {
    return new Response("Bad Request", { status: 400 });
  }

  if (process.env.STAGING_PASSWORD && !AUTH_PATHS.includes(pathname)) {
    const auth = req.headers.get("authorization");
    if (!auth || !auth.startsWith("Basic ")) {
      return new Response("Unauthorized", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="MultivRSS Staging"' },
      });
    }
    const decoded = atob(auth.slice(6));
    if (decoded !== process.env.STAGING_PASSWORD) {
      return new Response("Unauthorized", { status: 401 });
    }
  }

  // Root: redirect to language-prefixed home
  if (pathname === "/") {
    const token = await getToken({ req });
    if (token?.username) {
      return NextResponse.redirect(new URL(`/u/${token.username}`, req.url));
    }
    const lang = detectLang(req);
    return NextResponse.redirect(new URL(`/${lang}`, req.url));
  }

  // Language home: redirect logged-in users to dashboard
  const langMatch = pathname.match(/^\/(en|it)(\/|$)/);
  if (langMatch) {
    const token = await getToken({ req });
    if (token?.username && (pathname === `/${langMatch[1]}` || pathname === `/${langMatch[1]}/`)) {
      return NextResponse.redirect(new URL(`/u/${token.username}`, req.url));
    }
  }

  // Protected user routes. Match the /u segment exactly: a bare startsWith("/u")
  // also caught unrelated top-level paths (e.g. a Sentry tunnel route named
  // /u4gfnq2m), redirecting them to /login.
  if (pathname === "/u" || pathname.startsWith("/u/")) {
    const token = await getToken({ req });
    if (!token) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname + req.nextUrl.search);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|monitoring|_next/static|_next/image|favicon\\.ico|icon|manifest\\.|logo|assets|\\.well-known|sw\\.js).*)"],
};
