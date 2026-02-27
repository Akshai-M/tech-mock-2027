import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

const ADMIN_ENV = process.env.ADMIN_KEY || "";
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-change-me";

function verifyToken(token: string | undefined): boolean {
  if (!token) return false;

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    if (payload && payload.role === "admin") return true;
  } catch (e) {
    console.error("Token verification failed for token:", token, "error:", e);
  }

  return token === ADMIN_ENV;
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/" || pathname.startsWith("/api/admin")) {
    const cookieVal = req.cookies.get("adminToken")?.value;
    const authHeader = (req.headers.get("authorization") || "").replace(
      /^Bearer\s+/i,
      "",
    );

    const valid = verifyToken(cookieVal) || verifyToken(authHeader);

    if (valid) {
      return NextResponse.next();
    }

    const loginUrl = new URL("/login", req.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/api/admin/:path*"],
};
