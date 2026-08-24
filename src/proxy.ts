import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher([
  "/profile(.*)",
  "/watchlist(.*)",
  "/favorites(.*)",
  "/settings(.*)",
  "/preferences(.*)",
  "/history(.*)",
  "/swipe(.*)",
  "/rooms(.*)",
]);

const isAdminRoute = createRouteMatcher(["/admin(.*)"]);

const handler = clerkMiddleware(async (auth, req) => {
  if (isAdminRoute(req)) {
    await auth.protect();
    return;
  }

  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export function proxy(req: any, event: any) {
  return handler(req, event);
}

export default proxy;

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|icons|.*\\.).*)",
    "/(api|trpc)(.*)",
  ],
};
