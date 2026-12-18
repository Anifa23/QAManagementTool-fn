import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { safeNext } from "@/lib/safe-next";

/** The pages for people who are signed out. */
const SIGNED_OUT_PAGES = ["/sign-in", "/sign-up"];

/**
 * Picks which page to show. It isn't the security boundary: the API checks
 * the token on every request, so a page without a session has no data.
 */
export const proxy = auth((request) => {
  const { pathname, search, searchParams } = request.nextUrl;
  const signedIn = Boolean(request.auth);

  if (SIGNED_OUT_PAGES.includes(pathname)) {
    if (!signedIn) return NextResponse.next();
    return NextResponse.redirect(new URL(safeNext(searchParams.get("next")) ?? "/", request.url));
  }
  if (signedIn) return NextResponse.next();

  const url = new URL("/sign-in", request.url);
  if (pathname !== "/") url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url);
});

export const config = {
  // Every page, but not API routes, Next.js internals or files such as /growrwanda-logo.png.
  matcher: ["/((?!api/|_next/|.*\\.).*)"],
};
