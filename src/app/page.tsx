import { sql } from "@/lib/db";
import { categories } from "@/data/mock";
import type { Product } from "@/types";
import { HomeExperience } from "@/components/home/HomeExperience";

export const dynamic = "force-dynamic";

async function getLiveProducts(): Promise<Product[]> {
  const rows = await sql`
    SELECT p.id::text AS id, p.slug, p.title, COALESCE(p.description, '') AS description,
      p.price::float8 AS price, p.compare_at_price::float8 AS "oldPrice",
      p.average_rating::float8 AS rating, p.review_count AS "reviewCount",
      p.total_sold AS sold, c.slug AS category, s.id::text AS "storeId",
      s.name AS "storeName", s.handle AS "storeHandle",
      (SELECT pm.url FROM public.product_media pm
        WHERE pm.product_id = p.id AND pm.media_type = 'image'
        ORDER BY pm.sort_order LIMIT 1) AS image,
      COALESCE((SELECT json_agg(json_build_object(
        'id', pv.id::text, 'color', COALESCE(pv.color, 'Standart'),
        'size', COALESCE(pv.size, 'Standart'), 'stock', pv.stock_quantity
      ) ORDER BY pv.created_at)
      FROM public.product_variants pv
      WHERE pv.product_id = p.id AND pv.is_active = true AND pv.stock_quantity > 0), '[]'::json) AS variants
    FROM public.products p
    JOIN public.creator_stores s ON s.id = p.store_id AND s.status = 'active'
    LEFT JOIN public.categories c ON c.id = p.category_id AND c.is_active = true
    WHERE p.status = 'active'
      AND EXISTS (SELECT 1 FROM public.product_media pm
        WHERE pm.product_id = p.id AND pm.media_type = 'image' AND pm.url <> '')
      AND EXISTS (SELECT 1 FROM public.product_variants pv
        WHERE pv.product_id = p.id AND pv.is_active = true AND pv.stock_quantity > 0)
    ORDER BY p.published_at DESC NULLS LAST, p.created_at DESC
    LIMIT 80
  `;
  return rows.map((row: any) => ({
    id: row.id, slug: row.slug, title: row.title, description: row.description,
    sellerId: row.storeId, sellerName: row.storeName, sellerHandle: row.storeHandle,
    category: row.category ?? "", price: Number(row.price),
    oldPrice: row.oldPrice == null ? undefined : Number(row.oldPrice),
    rating: Number(row.rating ?? 0), reviewCount: Number(row.reviewCount ?? 0),
    image: row.image, variants: row.variants ?? [], reviews: [],
    sold: Number(row.sold ?? 0), merchantName: row.storeName, merchantUrl: "",
    source: "creator", sourceUpdatedAt: new Date().toISOString(),
    availability: "in_stock"
  }));
}

export default async function Home() {
  let stores: { id: string; name: string; handle: string; avatar: string | null; category: string | null }[] = [];
  let products: Product[] = [];
  let unavailable = false;
  try {
    stores = await sql`SELECT id::text AS id,name,handle,avatar_url AS avatar,category FROM public.creator_stores WHERE status='active' ORDER BY created_at DESC LIMIT 24`;
  } catch (error) {
    console.error("[home] stores unavailable", error);
  }
  try {
    products = await getLiveProducts();
  } catch (error) {
    console.error("[home] live catalog unavailable", error);
    unavailable = true;
  }
  return <HomeExperience stores={stores} products={products} categories={categories} unavailable={unavailable}/>;
}
