import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    if (token) {
      const role = token.role;

      if (role === "STAFF") {
        const allowedStaffPaths = ["/dashboard/pos", "/dashboard/stok", "/dashboard/history", "/dashboard/inventory", "/dashboard/kategori", "/dashboard/laporan"];
        const isDashboardRoot = pathname === "/dashboard";
        const isAllowed = isDashboardRoot || allowedStaffPaths.some(path => pathname.startsWith(path));
        if (!isAllowed) {
          return NextResponse.redirect(new URL("/dashboard/pos", req.url));
        }
      }

      if (role === "ADMIN") {
        const staffOnlyPaths = ["/dashboard/pos", "/dashboard/stok"];
        const isStaffOnly = staffOnlyPaths.some(path => pathname.startsWith(path));
        if (isStaffOnly) {
          return NextResponse.redirect(new URL("/dashboard", req.url));
        }
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => {
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
  ],
};