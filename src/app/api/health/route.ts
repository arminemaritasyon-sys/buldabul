import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await sql`SELECT current_database() AS database, now() AS checked_at`;
    const tables = await sql`SELECT count(*)::int AS count FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`;
    return NextResponse.json({ ok: true, service: "buldabul-api", database: "connected", databaseName: rows[0]?.database, publicTables: tables[0]?.count ?? 0, checkedAt: rows[0]?.checked_at });
  } catch (error) {
    console.error("[health] database check failed", error);
    return NextResponse.json({ ok: false, database: "disconnected" }, { status: 503 });
  }
}
