import { NextResponse, type NextRequest } from "next/server";
import { isIpAllowed } from "@/lib/ip";

export function middleware(req: NextRequest) {
  // Halaman 403 tidak perlu dicek lagi agar tidak loop.
  if (req.nextUrl.pathname === "/admin/access-denied") return NextResponse.next();

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "";
  const host = req.headers.get("host");

  if (!isIpAllowed(ip, host)) {
    return NextResponse.rewrite(new URL("/admin/access-denied", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
