import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const ADMIN_ENV = process.env.ADMIN_KEY || "";
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-change-me";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const mobileRaw = String(body.mobile || "").trim();
    const key = String(body.key || "").trim();



    return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
  } catch (err: any) {
    console.error("POST /api/auth error", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
