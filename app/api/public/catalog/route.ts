import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
const normalize = (value: string) => value.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c");
const stockOf = (value: any) => {
  const stock = value?.stok;
  if (stock?.tip === "tek") return Math.max(0, Number(stock.adet) || 0);
  if (stock?.tip === "matris") return Object.values((stock.hucreler || {}) as Record<string, unknown>).reduce<number>((sum, n) => sum + Math.max(0, Number(n) || 0), 0);
  return 0;
};
const slug = (value: string) => normalize(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function mapProduct(row: any) {
  const p = row.payload || {}, store = row.store || {}, path = Array.isArray(p.kategori?.yol) ? p.kategori.yol : [];
  const images = Array.isArray(p.gorseller) ? p.gorseller : [];
  const imageId = images[0]?.id || "";
  const colors = Array.isArray(p.renkler) ? p.renkler.map((x: any) => String(x.ad || "")) : [];
  const sizes = Array.isArray(p.bedenler) ? p.bedenler.map((x: any) => String(x)) : [];
  const price = Math.max(0, Number(p.fiyat) || 0) / 100;
  const oldPrice = Math.max(0, Number(p.eskiFiyat) || 0) / 100;
  return {
    id: String(row.id || p.id), name: String(p.ad || "Ürün"), brand: String(p.marka || store.name || "Buldabul"),
    price, oldPrice, image: imageId ? "/api/seller-media?id=" + encodeURIComponent(imageId) : "",
    category: String(path[0]?.ad || ""), categorySlug: String(path[0]?.slug || slug(path[0]?.ad || "")),
    subCategory: String(path[1]?.ad || ""), subSlug: String(path[1]?.slug || slug(path[1]?.ad || "")),
    seller: String(store.handle || ""), sellerName: String(store.name || "Satıcı mağazası"), avatar: String(store.avatar || ""),
    followers: "", rating: 0, reviews: 0, stock: stockOf(p), freeShipping: !!p.ucretsizKargo,
    hasVideo: !!row.has_video, influencer: false, created: row.published_at ? new Date(row.published_at).getTime() : 0,
    best: Number(p.satisSayisi || 0), colors, sizes
  };
}

export async function GET(req: NextRequest) {
  try {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL_MISSING");
    const db = neon(process.env.DATABASE_URL);
    const rows = await db`
      SELECT p.id, p.payload, p.published_at,
        jsonb_build_object('id', s.id::text, 'name', s.name, 'handle', s.handle, 'avatar', COALESCE(s.avatar_url, ''), 'verified', pr.is_verified) AS store,
        EXISTS (SELECT 1 FROM public.seller_catalog_videos v WHERE v.store_id = p.store_id AND v.status = 'yayinda' AND (v.payload->'urunIdleri' ? p.id)) AS has_video
      FROM public.seller_catalog_products p
      JOIN public.creator_stores s ON s.id = p.store_id
      JOIN public.profiles pr ON pr.id = p.user_id
      WHERE p.status = 'yayinda' AND s.status = 'active'
      ORDER BY p.published_at DESC NULLS LAST
    `;
    let products = rows.map(mapProduct);
    const sp = req.nextUrl.searchParams;
    const q = normalize(sp.get("q") || "");
    const category = sp.get("category") || "";
    const seller = normalize(sp.get("seller") || "");
    const brands = sp.getAll("brand").flatMap(x => x.split(",")).filter(Boolean).map(normalize);
    const sizes = sp.getAll("size").flatMap(x => x.split(",")).filter(Boolean).map(normalize);
    const colors = sp.getAll("color").flatMap(x => x.split(",")).filter(Boolean).map(normalize);
    const min = sp.has("min") ? Number(sp.get("min")) : undefined;
    const max = sp.has("max") ? Number(sp.get("max")) : undefined;
    const kargo = sp.get("kargo") === "1" || sp.get("kargo") === "true";
    const indirim = sp.get("indirim") === "1" || sp.get("indirim") === "true";
    const video = sp.get("video") === "1" || sp.get("video") === "true";
    const fenomen = sp.get("fenomen") === "1" || sp.get("fenomen") === "true";
    products = products.filter(p => {
      const searchable = normalize([p.name, p.brand, p.category, p.subCategory, p.sellerName].join(" "));
      return (!q || q.split(/\s+/).every(word => searchable.includes(word))) &&
        (!category || p.categorySlug === category || p.subSlug === category || normalize(p.category) === normalize(category) || normalize(p.subCategory) === normalize(category)) &&
        (!seller || normalize(p.seller) === seller) &&
        (!brands.length || brands.some(b => b === normalize(p.brand))) &&
        (!sizes.length || sizes.some(s => p.sizes.some((x: string) => normalize(x) === s))) &&
        (!colors.length || colors.some(s => p.colors.some((x: string) => normalize(x) === s))) &&
        (min === undefined || p.price >= min) && (max === undefined || p.price <= max) &&
        (!kargo || p.freeShipping) && (!indirim || p.oldPrice > p.price) &&
        (!video || p.hasVideo) && (!fenomen || p.influencer);
    });
    const sort = sp.get("sort") || "";
    if (sort === "yeni") products.sort((a, b) => b.created - a.created);
    else if (sort === "cok-satan") products.sort((a, b) => b.best - a.best);
    else if (sort === "fiyat-artan") products.sort((a, b) => a.price - b.price);
    else if (sort === "fiyat-azalan") products.sort((a, b) => b.price - a.price);
    else if (sort === "puan") products.sort((a, b) => b.rating - a.rating);
    const total = products.length;
    const page = Math.max(1, Number(sp.get("page")) || 1);
    const pageSize = 24;
    return NextResponse.json({
      urunler: products.slice((page - 1) * pageSize, page * pageSize),
      toplam: total,
      sayfaSayisi: Math.ceil(total / pageSize),
      facets: {
        toplam: total,
        markalar: [...new Set(products.map(p => p.brand))].map(name => ({ name, count: products.filter(p => p.brand === name).length })),
        bedenler: [...new Set(products.flatMap(p => p.sizes))].map(name => ({ name, count: products.filter(p => p.sizes.includes(name)).length })),
        renkler: [...new Set(products.flatMap(p => p.colors))].map(name => ({ name, count: products.filter(p => p.colors.includes(name)).length })),
        secenekler: { kargo: products.filter(p => p.freeShipping).length, indirim: products.filter(p => p.oldPrice > p.price).length, video: products.filter(p => p.hasVideo).length, fenomen: 0 }
      }
    });
  } catch (error) {
    console.error("public catalog GET", error);
    return NextResponse.json({ error: "CATALOG_UNAVAILABLE" }, { status: 500 });
  }
}
