import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { withAuth, type NextRequestWithAuth } from "next-auth/middleware";

/** Routes that need a signed-in user. The /plans list and /recipes stay public for browsing. */
export function requiresAuth(pathname: string): boolean {
  if (pathname === "/daily" || pathname.startsWith("/daily/")) return true;
  // /plans/new and /plans/<id>, but not the public /plans list itself.
  return /^\/plans\/[^/]+\/?$/.test(pathname);
}

const authMiddleware = withAuth({ pages: { signIn: "/login" } });

/** Public paths never touch NextAuth, so they keep working even where auth isn't configured. */
export default function middleware(req: NextRequest, event: NextFetchEvent) {
  if (!requiresAuth(req.nextUrl.pathname)) return NextResponse.next();
  return authMiddleware(req as NextRequestWithAuth, event);
}

// Note: a matcher like "/plans/:id" makes `id` optional in Next.js and also matches "/plans",
// so we match broadly here and decide in requiresAuth(). All mutations are additionally
// guarded inside each Server Action.
export const config = {
  matcher: ["/daily", "/plans/:path*"],
};
