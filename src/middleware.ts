import { withAuth } from "next-auth/middleware";

/** Routes that need a signed-in user. The /plans list and /recipes stay public for browsing. */
export function requiresAuth(pathname: string): boolean {
  if (pathname === "/daily" || pathname.startsWith("/daily/")) return true;
  // /plans/new and /plans/<id>, but not the public /plans list itself.
  return /^\/plans\/[^/]+\/?$/.test(pathname);
}

export default withAuth({
  pages: { signIn: "/login" },
  callbacks: {
    authorized: ({ req, token }) => !requiresAuth(req.nextUrl.pathname) || Boolean(token),
  },
});

// Note: a matcher like "/plans/:id" makes `id` optional in Next.js and also matches "/plans",
// so we match broadly here and decide in requiresAuth(). All mutations are additionally
// guarded inside each Server Action.
export const config = {
  matcher: ["/daily", "/plans/:path*"],
};
