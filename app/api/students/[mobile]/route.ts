import axios from "axios";
import { NextResponse } from "next/server";

const SINGLE_STUDENT_API_URL = process.env.ADMIN_API_URL;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ mobile: string }> },
) {
  const { mobile } = await params;
  try {
    const resp = await axios.get(`${SINGLE_STUDENT_API_URL}?mobile=${mobile}`);
    const data = resp.data;
    if (data && typeof data === "object" && data.error) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    if (!data || (typeof data === "object" && Object.keys(data).length === 0)) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error("student fetch error", err);
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }
}
