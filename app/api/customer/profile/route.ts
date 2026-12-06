import { NextRequest, NextResponse } from "next/server";
import { authenticateCustomer, database } from "../../../../lib/customer-auth";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const db = database();
    const rows = await db`SELECT id, display_name, username, avatar_url, phone, is_verified FROM public.profiles WHERE id = ${user.id} LIMIT 1`;
    const row: any = rows[0] || {};
    return NextResponse.json({ profile: {
      id: user.id,
      name: row.display_name || user.name,
      email: user.email,
      username: row.username || "",
      avatar: row.avatar_url || "",
      phone: row.phone || "",
      verified: !!row.is_verified
    } });
  } catch (error) {
    console.error("customer profile GET", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const body = await req.json();
    const name = String(body.name ?? user.name).trim();
    const phone = String(body.phone ?? "").replace(/\D/g, "");
    const avatar = body.avatar === null ? null : String(body.avatar ?? "");
    if (!name || name.length > 120) return NextResponse.json({ error: "INVALID_NAME" }, { status: 400 });
    if (phone && (phone.length < 10 || phone.length > 15)) return NextResponse.json({ error: "INVALID_PHONE" }, { status: 400 });
    const db = database();
    await db`
      INSERT INTO public.profiles(id, display_name, phone, avatar_url, role)
      VALUES (${user.id}, ${name}, ${phone || null}, ${avatar || null}, 'customer')
      ON CONFLICT (id) DO UPDATE SET
        display_name = EXCLUDED.display_name,
        phone = CASE WHEN EXCLUDED.phone IS NULL THEN public.profiles.phone ELSE EXCLUDED.phone END,
        avatar_url = CASE WHEN EXCLUDED.avatar_url IS NULL THEN public.profiles.avatar_url ELSE EXCLUDED.avatar_url END,
        updated_at = now()
    `;
    return NextResponse.json({ ok: true });
  } catch (error: any) {
    const message = String(error?.message || "");
    if (message.includes("profiles_phone_key")) return NextResponse.json({ error: "PHONE_EXISTS" }, { status: 409 });
    console.error("customer profile POST", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
