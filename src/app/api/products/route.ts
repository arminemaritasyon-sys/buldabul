import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const limit = Math.min(Math.max(Number(params.get("limit") ?? 24) || 24, 1), 60);
  const category = params.get("category");
  const q = params.get("q")?.trim() || null;
  const creator = params.get("creator");
  try {
    const rows = await sql`
      SELECT p.id, p.slug, p.title, p.description, p.price::float8 AS price,
        p.compare_at_price::float8 AS "oldPrice", p.currency,
        p.average_rating::float8 AS rating, p.review_count AS "reviewCount",
        p.total_sold AS sold, p.status, p.created_at AS "createdAt",
        c.slug AS category, s.id AS "storeId", s.name AS "storeName", s.handle AS "storeHandle",
        COALESCE((SELECT json_agg(json_build_object('id',pm.id,'url',pm.url,'alt',pm.alt_text,'type',pm.media_type) ORDER BY pm.sort_order) FROM public.product_media pm WHERE pm.product_id=p.id),'[]'::json) AS media,
        COALESCE((SELECT json_agg(json_build_object('id',pv.id,'sku',pv.sku,'title',pv.title,'color',pv.color,'size',pv.size,'stock',pv.stock_quantity,'price',pv.price_override) ORDER BY pv.created_at) FROM public.product_variants pv WHERE pv.product_id=p.id AND pv.is_active=true),'[]'::json) AS variants
      FROM public.products p
      JOIN public.creator_stores s ON s.id=p.store_id AND s.status='active'
      LEFT JOIN public.categories c ON c.id=p.category_id
      WHERE p.status='active' AND (${category}::text IS NULL OR c.slug=${category})
        AND (${creator}::text IS NULL OR s.handle=${creator})
        AND (${q}::text IS NULL OR p.title ILIKE '%'||${q}||'%' OR COALESCE(p.description,'') ILIKE '%'||${q}||'%' OR s.name ILIKE '%'||${q}||'%')
      ORDER BY p.published_at DESC NULLS LAST,p.created_at DESC LIMIT ${limit}`;
    return NextResponse.json({ data: rows, count: rows.length });
  } catch (error) {
    console.error("[products] query failed", error);
    return NextResponse.json({ error: "Ürünler şu anda yüklenemiyor." }, { status: 503 });
  }
}
