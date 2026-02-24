import { NextResponse } from "next/server";
import axios from "axios"

const ADMIN_API_URL = process.env.ADMIN_API_URL

export async function GET(){
try {
    const response = await axios.get(ADMIN_API_URL!)
    const data = response.data
    return NextResponse.json(data)
} catch (error) {
    console.error("Error in GET /api/admin:", error);
    return NextResponse.json({ error: "Internal server error"}, { status: 500})
}
}
