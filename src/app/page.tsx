import Link from "next/link";
import { ArrowRight, Shirt, Sparkles, Baby, House, Footprints, Smartphone, Watch, Dumbbell, BookOpen, Grid2X2, Store, ChevronRight, Play } from "lucide-react";
import { sql } from "@/lib/db";
import { ProductGrid } from "@/components/product/ProductGrid";
import { categories } from "@/data/mock";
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
    LIMIT 40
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

const categoryIcons = [Shirt, Sparkles, Baby, House, Footprints, Smartphone, Watch, Dumbbell, BookOpen, Grid2X2];

export default async function Home() {
  let stores: any[] = [];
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
  const heroProduct = products[0];
  const deals = products.filter((product) => product.oldPrice && product.oldPrice > product.price);
  const formatPrice = (value: number) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(value);

  return (
    <div className="min-h-[60vh] bg-[#F6F6F6] pb-10">
      <div className="mx-auto max-w-[1280px] space-y-4 px-3 pt-3 sm:space-y-5 sm:px-5 sm:pt-5">
        <section className="grid gap-3 lg:grid-cols-[minmax(0,1.8fr)_minmax(250px,.8fr)]">
          <div className="relative isolate flex min-h-[205px] overflow-hidden rounded-[5px] border border-[#F0E3D8] bg-[#FFF5ED] sm:min-h-[270px]">
            <div className="relative z-10 flex w-[58%] flex-col justify-center px-4 py-5 sm:w-[55%] sm:px-8 sm:py-8">
              <span className="mb-3 text-[10px] font-extrabold tracking-[.16em] text-[#D66A20] sm:text-xs">BULDABUL'DA ALIŞVERİŞ</span>
              <h1 className="max-w-[390px] text-[24px] font-extrabold leading-[1.12] tracking-[-.7px] text-[#242424] sm:text-[36px] sm:leading-[1.08]">Yeni favorini<br className="hidden sm:block"/> burada bul.</h1>
              <p className="mt-2 max-w-[300px] text-[11px] leading-[17px] text-[#6D625B] sm:mt-3 sm:text-sm sm:leading-6">Mağazaları keşfet, seçkileri incele, beğendiğin ürünleri sepetine ekle.</p>
              <Link href="#urunler" className="mt-4 inline-flex h-9 w-fit items-center gap-2 rounded-[4px] bg-[#F27A1A] px-4 text-[11px] font-bold text-white transition hover:bg-[#DF6A11] sm:mt-5 sm:h-11 sm:px-5 sm:text-xs">Alışverişe başla <ArrowRight size={15}/></Link>
            </div>
            {heroProduct ? <Link href={"/urun/"+heroProduct.slug} aria-label={heroProduct.title} className="absolute inset-y-0 right-0 flex w-[44%] items-center justify-center overflow-hidden bg-[#F8E8DB] sm:w-[45%]">
              <div className="absolute inset-0 opacity-40" style={{backgroundImage:"radial-gradient(#D9BDA7 0.7px, transparent 0.7px)",backgroundSize:"13px 13px"}}/>
              <img src={heroProduct.image} alt={heroProduct.title} className="relative z-10 h-[88%] w-[88%] object-contain mix-blend-multiply drop-shadow-[0_12px_18px_rgba(70,45,25,.12)]"/>
              <div className="absolute bottom-3 left-2 right-2 z-20 rounded-[4px] bg-white/95 px-2 py-2 shadow-sm sm:bottom-5 sm:left-5 sm:right-5 sm:px-3">
                <p className="line-clamp-1 text-[9px] font-semibold text-[#555] sm:text-xs">{heroProduct.title}</p>
                <p className="mt-0.5 text-xs font-extrabold text-[#D96719] sm:text-sm">{formatPrice(heroProduct.price)}</p>
              </div>
            </Link> : <div className="absolute inset-y-0 right-0 flex w-[40%] items-center justify-center bg-[#F8E8DB]"><Store size={54} strokeWidth={1.1} className="text-[#D89A6D]"/></div>}
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <Link href="/fenomenler" className="group flex min-h-[100px] items-center justify-between overflow-hidden rounded-[5px] border border-[#E8E8E8] bg-white px-3 py-3 transition hover:border-[#F0B98F] sm:min-h-0 sm:px-5">
              <div><span className="text-[9px] font-bold tracking-[.12em] text-[#D66A20] sm:text-[10px]">MAĞAZALAR</span><h2 className="mt-1 text-[13px] font-extrabold text-[#292929] sm:text-base">Satıcıları keşfet</h2><span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-[#777] sm:text-xs">Mağazalara git <ArrowRight size={12}/></span></div>
              <Store size={30} strokeWidth={1.2} className="mr-1 shrink-0 text-[#E8751C] sm:mr-3 sm:h-10 sm:w-10"/>
            </Link>
            <Link href="/kesfet" className="group flex min-h-[100px] items-center justify-between overflow-hidden rounded-[5px] border border-[#E8E8E8] bg-white px-3 py-3 transition hover:border-[#F0B98F] sm:min-h-0 sm:px-5">
              <div><span className="text-[9px] font-bold tracking-[.12em] text-[#D66A20] sm:text-[10px]">VİDEOLU KEŞİF</span><h2 className="mt-1 text-[13px] font-extrabold text-[#292929] sm:text-base">İlham al, keşfet</h2><span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-[#777] sm:text-xs">Keşfet'e git <ArrowRight size={12}/></span></div>
              <Play size={29} strokeWidth={1.5} className="mr-1 shrink-0 text-[#E8751C] sm:mr-3 sm:h-10 sm:w-10"/>
            </Link>
          </div>
        </section>

        <section className="overflow-hidden rounded-[5px] border border-[#EAEAEA] bg-white px-3 py-4 sm:px-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-extrabold text-[#292929] sm:text-base">Kategoriler</h2><span className="text-[10px] text-[#999] sm:text-xs">Alışverişe göz at</span></div>
          <div className="grid grid-cols-5 gap-x-1 gap-y-4 sm:grid-cols-10 sm:gap-3">
            {categories.map((category,index)=>{const Icon=categoryIcons[index]||Grid2X2;return <Link key={category.id} href={"/kategori/"+category.slug} className="group flex min-w-0 flex-col items-center gap-2 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#EDEDED] bg-[#FAFAFA] text-[#444] transition group-hover:border-[#F2B17F] group-hover:bg-[#FFF5ED] group-hover:text-[#E8751C] sm:h-[58px] sm:w-[58px]"><Icon size={20} strokeWidth={1.55}/></span>
              <span className="line-clamp-2 max-w-[68px] text-[9px] font-semibold leading-[13px] text-[#555] sm:max-w-[90px] sm:text-[11px] sm:leading-4">{category.name}</span>
            </Link>})}
          </div>
        </section>

        {stores.length>0&&<section className="rounded-[5px] border border-[#EAEAEA] bg-white px-3 py-4 sm:px-5">
          <div className="mb-3 flex items-center justify-between"><div><h2 className="text-sm font-extrabold text-[#292929] sm:text-base">Mağazalar</h2><p className="mt-0.5 text-[10px] text-[#888] sm:text-xs">Buldabul'daki satıcıları keşfet</p></div><Link href="/fenomenler" className="inline-flex items-center gap-1 text-[10px] font-bold text-[#D96719] sm:text-xs">Tüm mağazalar <ChevronRight size={14}/></Link></div>
          <div className="flex gap-4 overflow-x-auto pb-1 scrollbar-hide sm:gap-6">
            {stores.map((store)=><Link key={store.id} href={"/magaza/"+store.handle} className="w-[70px] shrink-0 text-center sm:w-[82px]">
              <div className="mx-auto flex h-[68px] w-[68px] items-center justify-center overflow-hidden rounded-full border-2 border-[#F27A1A] bg-[#F7F7F7] p-[3px] sm:h-[80px] sm:w-[80px]">{store.avatar?<img src={store.avatar} alt={store.name} className="h-full w-full rounded-full object-cover"/>:<span className="flex h-full w-full items-center justify-center rounded-full bg-[#F0F0F0] text-xl font-bold text-[#888]">{String(store.name||"M").slice(0,1).toLocaleUpperCase("tr-TR")}</span>}</div>
              <p className="mt-2 truncate text-[10px] font-bold text-[#333] sm:text-xs">{store.name}</p><p className="mt-0.5 truncate text-[9px] text-[#888] sm:text-[10px]">{store.category||"Mağaza"}</p>
            </Link>)}
          </div>
        </section>}

        {unavailable ? <section className="rounded-[5px] border border-[#EAEAEA] bg-white px-5 py-12 text-center"><h2 className="text-base font-bold text-[#292929]">Ürünler şu anda yüklenemiyor</h2><p className="mt-2 text-sm text-[#777]">Lütfen biraz sonra tekrar dene.</p></section> : <>
          {deals.length>0&&<section className="rounded-[5px] border border-[#EAEAEA] bg-white p-3 sm:p-5"><div className="mb-4 flex items-center justify-between"><div><p className="text-[9px] font-extrabold tracking-[.12em] text-[#E8751C] sm:text-[10px]">KAÇIRMA</p><h2 className="mt-1 text-base font-extrabold text-[#292929] sm:text-lg">Fırsat ürünleri</h2></div><span className="text-[10px] text-[#888] sm:text-xs">{deals.length} ürün</span></div><ProductGrid items={deals}/></section>}
          <section id="urunler" className="scroll-mt-36 rounded-[5px] border border-[#EAEAEA] bg-white p-3 sm:p-5">
            <div className="mb-4 flex items-center justify-between"><div><p className="text-[9px] font-extrabold tracking-[.12em] text-[#E8751C] sm:text-[10px]">BULDABUL'DA</p><h2 className="mt-1 text-base font-extrabold text-[#292929] sm:text-lg">Yeni eklenen ürünler</h2></div><span className="text-[10px] text-[#888] sm:text-xs">{products.length} ürün</span></div>
            {products.length>0?<ProductGrid items={products}/>:<div className="py-12 text-center"><p className="text-sm font-semibold text-[#555]">Henüz yayında ürün bulunmuyor.</p><p className="mt-1 text-xs text-[#999]">Satıcılar ürün eklediğinde burada görünecek.</p></div>}
          </section>
        </>}
      </div>
    </div>
  );
}
