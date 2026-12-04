import Link from "next/link";
import { Store } from "lucide-react";
import { sql } from "@/lib/db";
import { ProductGrid } from "@/components/product/ProductGrid";
import type { Product } from "@/types";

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
    LIMIT 24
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
  let stores: {id:string;name:string;handle:string;avatar:string|null;category:string|null}[] = [];
  let products: Product[] = [];
  let unavailable = false;
  try { stores = await sql`SELECT id::text AS id,name,handle,avatar_url AS avatar,category FROM public.creator_stores WHERE status='active' ORDER BY created_at DESC LIMIT 24`; } catch (error) { console.error("[home] stores unavailable", error); }
  try { products = await getLiveProducts(); }
  catch (error) { console.error("[home] live catalog unavailable", error); unavailable = true; }

  return <div className="mx-auto min-h-[60vh] max-w-[1280px] space-y-5 px-3 pb-10 pt-5 sm:px-5 sm:pt-8">
    <section className="flex items-end justify-between gap-3">
      <div>
        <p className="mb-1 text-[11px] font-bold tracking-[.12em] text-[#E8751C]">BULDABUL PAZARYERİ</p>
        <h1 className="text-[23px] font-extrabold tracking-[-.6px] text-[#292929] sm:text-[28px]">Gerçek mağazalar, gerçek ürünler.</h1>
        <p className="mt-1 text-sm text-[#777]">Üreticilerin ve içerik üreticilerinin ürünlerini keşfet.</p>
      </div>
      <Link href="/kesfet" className="shrink-0 text-xs font-bold text-[#E8751C]">Keşfet</Link>
    </section>


    {stores.length>0&&<section className="rounded-2xl border border-[#EEEEEE] bg-white px-3 py-4 sm:px-5"><div className="mb-3 flex items-center justify-between"><div><p className="text-[10px] font-bold tracking-[.12em] text-[#E8751C]">MAĞAZALARI KEŞFET</p><h2 className="mt-1 text-base font-extrabold text-[#292929]">Öne çıkan satıcılar</h2></div><Link href="/fenomenler" className="text-xs font-bold text-[#E8751C]">Tümünü gör</Link></div><div className="flex gap-4 overflow-x-auto pb-1 scrollbar-hide">{stores.map(store=><Link key={store.id} href={"/magaza/"+store.handle} className="w-[76px] shrink-0 text-center sm:w-[88px]"><div className="mx-auto h-[76px] w-[76px] rounded-full bg-gradient-to-tr from-[#F27A1A] via-[#F8B65C] to-[#E85C38] p-[3px] sm:h-[88px] sm:w-[88px]"><div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#F6F6F6]">{store.avatar?<img src={store.avatar} alt={store.name} className="h-full w-full object-cover"/>:<Store size={26} className="text-[#999]"/>}</div></div><p className="mt-2 truncate text-xs font-bold text-[#333]">{store.name}</p><p className="mt-0.5 truncate text-[10px] text-[#888]">{store.category||"Mağaza"}</p></Link>)}</div></section>}

    {unavailable ? (
      <section className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-white px-5 text-center">
        <h2 className="text-lg font-bold text-[#292929]">Ürün kataloğuna şu anda ulaşılamıyor</h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-[#777]">Veritabanı bağlantısı kontrol ediliyor. Lütfen biraz sonra tekrar dene.</p>
      </section>
    ) : products.length ? (
      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 className="text-lg font-extrabold text-[#292929]">Yayındaki ürünler</h2>
          <span className="text-xs text-[#888]">{products.length} ürün</span>
        </div>
        <ProductGrid items={products}/>
      </section>
    ) : (
      <section className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-[#DCDCDC] bg-white px-5 text-center">
        <h2 className="text-lg font-bold text-[#292929]">Henüz yayında ürün yok</h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-[#777]">Mağazalar ürünlerini yayınladığında burada gerçek ürünleri göreceksin. Demo içerik göstermiyoruz.</p>
      </section>
    )}
  </div>;
}
