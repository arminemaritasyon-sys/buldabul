import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export async function GET(req: NextRequest) {
  try {
    const handle = (req.nextUrl.searchParams.get("handle") || "").trim().toLocaleLowerCase("tr-TR");
    if (!handle) return NextResponse.json({ error: "HANDLE_REQUIRED" }, { status: 400 });
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL_MISSING");
    const sql = neon(process.env.DATABASE_URL);
    const stores = await sql`
      SELECT s.id::text AS id, s.name, s.handle, s.bio, s.avatar_url, s.cover_url, s.seller_data,
        p.is_verified, p.created_at
      FROM public.creator_stores s
      JOIN public.profiles p ON p.id = s.owner_id
      WHERE lower(s.handle) = ${handle} AND s.status = 'active'
      LIMIT 1
    `;
    if (!stores[0]) return NextResponse.json({ error: "STORE_NOT_FOUND" }, { status: 404 });
    const store: any = stores[0];
    const products = await sql`
      SELECT id, payload, published_at
      FROM public.seller_catalog_products
      WHERE store_id = ${store.id} AND status = 'yayinda'
      ORDER BY published_at DESC
    `;
    return NextResponse.json({
      store: {
        id: store.id, name: store.name, handle: store.handle, bio: store.bio || "",
        avatar: store.avatar_url || "", cover: store.cover_url || "",
        verified: !!store.is_verified, createdAt: store.created_at,
        data: store.seller_data || {}
      },
      products: products.map((row: any) => ({
        ...row.payload,
        id: row.id,
        store: { id: store.id, name: store.name, handle: store.handle, avatar: store.avatar_url || "", verified: !!store.is_verified }
      }))
    });
  } catch (error) {
    console.error("public store GET", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
