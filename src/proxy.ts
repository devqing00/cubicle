import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const sessionCookie = request.cookies.get("cubicle-session")?.value;
  
  // Allow explicit interactive demo preview strictly when ?preview=student|tutor is present
  const previewRole = request.nextUrl.searchParams.get("preview");
  const isDashboardPreview =
    request.nextUrl.pathname.startsWith("/dashboard") &&
    (previewRole === "student" || previewRole === "tutor");

  // Define routes that require authentication
  const isProtectedRoute =
    request.nextUrl.pathname.startsWith("/dashboard") && !isDashboardPreview;

  if (isProtectedRoute && !sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If trying to access login page while already authenticated
  if (request.nextUrl.pathname.startsWith("/login") && sessionCookie) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
