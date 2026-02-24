import { NextResponse } from "next/server";
import axios from "axios"

const ADMIN_API_URL = process.env.ADMIN_API_URL

import jwt from "jsonwebtoken";

export async function GET(req: Request){
  const ADMIN_ENV = process.env.ADMIN_KEY || "";
  const JWT_SECRET = process.env.JWT_SECRET || "super-secret-change-me";

  const authHeader = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const cookieHeader = req.headers.get("cookie") || "";
  const rawCookie = cookieHeader.match(/adminToken=([^;]+)/)?.[1] || "";

  const validate = (token: string) => {
    if (!token) return false;
    try {
      const payload = jwt.verify(token, JWT_SECRET) as any;
      if (payload && payload.role === "admin") return true;
    } catch {
        console.error("Token verification failed for token:", token);
        return false;
    }
    return token === ADMIN_ENV;
  };

  if (validate(authHeader) || validate(rawCookie)) {
    try {
      const response = await axios.get(ADMIN_API_URL!);
      const data = response.data;
      return NextResponse.json(data);
    } catch (error) {
      console.error("Error in GET /api/admin:", error);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
  }

  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}