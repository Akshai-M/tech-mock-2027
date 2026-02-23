import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const ADMIN_ENV = process.env.ADMIN_KEY || "";
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-change-me";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const mobileRaw = String(body.mobile || "").trim();
    const key = String(body.key || "").trim();

    if (mobileRaw && mobileRaw.length === 36) {

      console.log(mobileRaw, "admin")
      const ok = mobileRaw === ADMIN_ENV;
      if (!ok) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
      const token = jwt.sign({ role: "admin" }, JWT_SECRET, { expiresIn: "2h" });
      return NextResponse.json({ token });
    }

    if (mobileRaw && mobileRaw.length <= 10) {
        console.log(mobileRaw, "student")
      const cleaned = mobileRaw.replace(/\D/g, "");
      if (!/^[0-9]{10,12}$/.test(cleaned)) {
        return NextResponse.json({ error: "Invalid mobile" }, { status: 400 });
      }
      return NextResponse.json({ mobile: cleaned });
    }

    return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
  } catch (err: any) {
    console.error("POST /api/auth error", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
