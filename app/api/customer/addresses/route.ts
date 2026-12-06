import { NextRequest, NextResponse } from "next/server";
import { authenticateCustomer, database } from "../../../../lib/customer-auth";

export const runtime = "nodejs";
const normalizePhone = (value: unknown) => String(value || "").replace(/\D/g, "");

export async function GET(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const db = database();
    const rows = await db`
      SELECT id::text AS id, title, recipient_name, phone, city, district, neighborhood, address_line,
        postal_code, is_default, created_at
      FROM public.customer_addresses
      WHERE user_id = ${user.id}
      ORDER BY is_default DESC, created_at DESC
    `;
    return NextResponse.json({ items: rows });
  } catch (error) {
    console.error("customer addresses GET", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const body = await req.json();
    const title = String(body.title || "Ev").trim().slice(0,40);
    const recipient = String(body.recipientName || "").trim();
    const phone = normalizePhone(body.phone);
    const city = String(body.city || "").trim();
    const district = String(body.district || "").trim();
    const neighborhood = String(body.neighborhood || "").trim();
    const line = String(body.addressLine || "").trim();
    const postal = String(body.postalCode || "").trim();
    const isDefault = !!body.isDefault;
    if (!recipient || !city || !district || !line || phone.length < 10 || phone.length > 15)
      return NextResponse.json({ error: "INVALID_ADDRESS" }, { status: 400 });
    const db = database();
    const existing = await db`SELECT count(*)::int AS count FROM public.customer_addresses WHERE user_id = ${user.id}`;
    const makeDefault = isDefault || Number(existing[0]?.count || 0) === 0;
    if (makeDefault) await db`UPDATE public.customer_addresses SET is_default = false WHERE user_id = ${user.id}`;
    const rows = await db`
      INSERT INTO public.customer_addresses(user_id, title, recipient_name, phone, city, district, neighborhood, address_line, postal_code, is_default)
      VALUES (${user.id}, ${title}, ${recipient}, ${phone}, ${city}, ${district}, ${neighborhood || null}, ${line}, ${postal || null}, ${makeDefault})
      RETURNING id::text AS id, title, recipient_name, phone, city, district, neighborhood, address_line, postal_code, is_default, created_at
    `;
    return NextResponse.json({ item: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("customer addresses POST", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const body = await req.json();
    const id = String(body.id || "");
    const title = String(body.title || "Ev").trim().slice(0, 40);
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "INVALID_ADDRESS_ID" }, { status: 400 });
    const recipient = String(body.recipientName || "").trim();
    const phone = normalizePhone(body.phone);
    const city = String(body.city || "").trim();
    const district = String(body.district || "").trim();
    const neighborhood = String(body.neighborhood || "").trim();
    const line = String(body.addressLine || "").trim();
    const postal = String(body.postalCode || "").trim();
    const isDefault = !!body.isDefault;
    if (!recipient || !city || !district || !line || phone.length < 10 || phone.length > 15)
      return NextResponse.json({ error: "INVALID_ADDRESS" }, { status: 400 });
    const db = database();
    if (isDefault) await db`UPDATE public.customer_addresses SET is_default = false WHERE user_id = ${user.id}`;
    const rows = await db`
      UPDATE public.customer_addresses SET title = ${title}, recipient_name = ${recipient}, phone = ${phone}, city = ${city},
        district = ${district}, neighborhood = ${neighborhood || null}, address_line = ${line},
        postal_code = ${postal || null}, is_default = ${isDefault}
      WHERE id = ${id}::uuid AND user_id = ${user.id}
      RETURNING id::text AS id, title, recipient_name, phone, city, district, neighborhood, address_line, postal_code, is_default, created_at
    `;
    if (!rows[0]) return NextResponse.json({ error: "ADDRESS_NOT_FOUND" }, { status: 404 });
    return NextResponse.json({ item: rows[0] });
  } catch (error) {
    console.error("customer addresses PATCH", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const id = req.nextUrl.searchParams.get("id") || "";
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "INVALID_ADDRESS_ID" }, { status: 400 });
    const db = database();
    const deleted = await db`DELETE FROM public.customer_addresses WHERE id = ${id}::uuid AND user_id = ${user.id} RETURNING is_default`;
    if (!deleted.length) return NextResponse.json({ error: "ADDRESS_NOT_FOUND" }, { status: 404 });
    if (deleted[0].is_default) {
      const next = await db`SELECT id FROM public.customer_addresses WHERE user_id = ${user.id} ORDER BY created_at DESC LIMIT 1`;
      if (next[0]) await db`UPDATE public.customer_addresses SET is_default = true WHERE id = ${next[0].id}`;
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("customer addresses DELETE", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
