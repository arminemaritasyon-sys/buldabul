import { NextRequest, NextResponse } from "next/server";
import { authenticateCustomer, database } from "../../../../lib/customer-auth";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const db = database();
    const rows = await db`
      SELECT f.product_id, f.created_at, p.payload,
        s.id AS store_id, s.name AS store_name, s.handle, s.avatar_url, pr.is_verified
      FROM public.seller_product_favorites f
      JOIN public.seller_catalog_products p ON p.id = f.product_id
      JOIN public.creator_stores s ON s.id = p.store_id
      JOIN public.profiles pr ON pr.id = p.user_id
      WHERE f.user_id = ${user.id} AND p.status = 'yayinda' AND s.status = 'active'
      ORDER BY f.created_at DESC
    `;
    return NextResponse.json({ items: rows.map((row: any) => ({
      ...row.payload,
      createdAt: row.created_at,
      store: { id: row.store_id, name: row.store_name, handle: row.handle, avatar: row.avatar_url, verified: row.is_verified, is_verified: row.is_verified }
    })) });
  } catch (error) {
    console.error("customer favorites GET", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const body = await req.json();
    const productId = String(body.productId || "");
    const action = String(body.action || "toggle");
    if (!productId) return NextResponse.json({ error: "PRODUCT_REQUIRED" }, { status: 400 });
    const db = database();
    const available = await db`
      SELECT p.id FROM public.seller_catalog_products p
      JOIN public.creator_stores s ON s.id = p.store_id
      WHERE p.id = ${productId} AND p.status = 'yayinda' AND s.status = 'active' LIMIT 1
    `;
    if (!available[0]) return NextResponse.json({ error: "PRODUCT_NOT_AVAILABLE" }, { status: 404 });
    if (action === "remove") {
      await db`DELETE FROM public.seller_product_favorites WHERE user_id = ${user.id} AND product_id = ${productId}`;
    } else if (action === "add") {
      await db`INSERT INTO public.seller_product_favorites(user_id, product_id) VALUES (${user.id}, ${productId}) ON CONFLICT DO NOTHING`;
    } else if (action === "toggle") {
      const exists = await db`SELECT 1 FROM public.seller_product_favorites WHERE user_id = ${user.id} AND product_id = ${productId} LIMIT 1`;
      if (exists.length) await db`DELETE FROM public.seller_product_favorites WHERE user_id = ${user.id} AND product_id = ${productId}`;
      else await db`INSERT INTO public.seller_product_favorites(user_id, product_id) VALUES (${user.id}, ${productId}) ON CONFLICT DO NOTHING`;
    } else return NextResponse.json({ error: "UNKNOWN_ACTION" }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("customer favorites POST", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
