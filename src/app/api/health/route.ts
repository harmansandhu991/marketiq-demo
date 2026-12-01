import { NextResponse } from "next/server";
import { db } from "@/lib/db";
export async function GET() { try { db.get("SELECT 1 x"); return NextResponse.json({ ok: true, app: "MarketIQ AI", version: "0.1.0" }); } catch { return NextResponse.json({ ok: false }, { status: 500 }); } }
