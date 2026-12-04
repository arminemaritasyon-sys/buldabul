import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Giriş yapmalısın." }, { status: 401 });
  const rows = await sql`
    SELECT p.id::text AS id, p.title, p.slug, p.description, p.price::float8 AS price,
      p.compare_at_price::float8 AS "compareAtPrice", p.status, p.total_sold AS sold,
      p.created_at AS "createdAt", COALESCE(pm.url, '') AS image,
      pv.id::text AS "variantId", COALESCE(pv.stock_quantity, 0) AS stock
    FROM public.creator_stores s
    JOIN public.products p ON p.store_id = s.id
    LEFT JOIN LATERAL (SELECT url FROM public.product_media WHERE product_id=p.id AND media_type='image' ORDER BY sort_order LIMIT 1) pm ON true
    LEFT JOIN LATERAL (SELECT id, stock_quantity FROM public.product_variants WHERE product_id=p.id AND is_active=true ORDER BY created_at LIMIT 1) pv ON true
    WHERE s.owner_id = ${user.id} AND p.status = 'active'
    ORDER BY p.created_at DESC LIMIT 100
  `;
  return NextResponse.json({ products: rows });
}

export async function POST(request: Request) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Giriş yapmalısın." }, { status: 401 });
  let body: any;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Form okunamadı." }, { status: 400 }); }
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 120) : "";
  const description = typeof body.description === "string" ? body.description.trim().slice(0, 3000) : "";
  const image = typeof body.image === "string" ? body.image.trim() : "";
  const price = Number(body.price);
  const stock = Math.floor(Number(body.stock));
  const compareAtPrice = body.compareAtPrice ? Number(body.compareAtPrice) : null;
  const category = typeof body.category === "string" ? body.category.trim().slice(0, 60) : "";
  if (title.length < 2 || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0 || stock > 100000) {
    return NextResponse.json({ error: "Ürün adı, geçerli fiyat ve stok bilgisi zorunludur." }, { status: 400 });
  }
  try {
    const imageUrl = new URL(image);
    if (!["https:", "http:"].includes(imageUrl.protocol)) throw new Error("invalid image");
  } catch {
    return NextResponse.json({ error: "Ürün görseli için geçerli bir https:// bağlantısı gir." }, { status: 400 });
  }
  if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice < price)) {
    return NextResponse.json({ error: "Eski fiyat, satış fiyatından yüksek olmalı." }, { status: 400 });
  }
  try {
    const stores = await sql`SELECT id::text AS id FROM public.creator_stores WHERE owner_id=${user.id} AND status='active' LIMIT 1`;
    if (!stores.length) return NextResponse.json({ error: "Önce mağazanı oluştur." }, { status: 409 });
    const storeId = stores[0].id;
    const slugBase = title.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "urun";
    const slug = slugBase + "-" + crypto.randomUUID().slice(0, 8);
    const rows = await sql`
      WITH product AS (
        INSERT INTO public.products(store_id,title,slug,description,price,compare_at_price,status,source,metadata,published_at)
        VALUES(${storeId}::uuid,${title},${slug},${description || null},${price},${compareAtPrice},'active','creator',jsonb_build_object('category',${category}::text),now())
        RETURNING id, title, slug, price
      ), media AS (
        INSERT INTO public.product_media(product_id,url,alt_text,sort_order,media_type)
        SELECT id,${image},${title},0,'image' FROM product RETURNING product_id
      ), variant AS (
        INSERT INTO public.product_variants(product_id,title,stock_quantity,is_active)
        SELECT id,'Standart',${stock},true FROM product RETURNING id,product_id,stock_quantity
      )
      SELECT p.id::text AS id,p.title,p.slug,p.price::float8 AS price,v.id::text AS "variantId",v.stock_quantity AS stock
      FROM product p JOIN variant v ON v.product_id=p.id
    `;
    return NextResponse.json({ product: rows[0], message: "Ürün mağazanda yayına alındı." }, { status: 201 });
  } catch (error) {
    console.error("[seller-products] create failed", error);
    return NextResponse.json({ error: "Ürün kaydedilemedi. Bilgileri kontrol edip tekrar dene." }, { status: 500 });
  }
}

export async function PATCH(request:Request){
 const {data}=await auth.getSession();const user=data?.user;if(!user)return NextResponse.json({error:"Giriş yapmalısın."},{status:401});
 let body:any;try{body=await request.json();}catch{return NextResponse.json({error:"Ürün bilgileri okunamadı."},{status:400});}
 const id=String(body.productId||"");const price=Number(body.price);const stock=Number(body.stock);const compare=body.compareAtPrice===""||body.compareAtPrice===null?null:Number(body.compareAtPrice);const status=String(body.status||"active");
 if(!/^[0-9a-f-]{36}$/i.test(id)||!Number.isFinite(price)||price<=0||!Number.isInteger(stock)||stock<0||stock>100000||!["active","archived"].includes(status)||(compare!==null&&(!Number.isFinite(compare)||compare<price)))return NextResponse.json({error:"Fiyat, stok veya ürün durumu geçersiz."},{status:400});
 const rows=await sql`
  UPDATE public.products p SET price=${price},compare_at_price=${compare},status=${status},updated_at=now()
  WHERE p.id=${id}::uuid AND p.store_id IN (SELECT id FROM public.creator_stores WHERE owner_id=${user.id})
  RETURNING p.id::text AS id
 `;
 if(!rows.length)return NextResponse.json({error:"Ürün bulunamadı."},{status:404});
 await sql`UPDATE public.product_variants SET stock_quantity=${stock} WHERE product_id=${id}::uuid AND is_active=true`;
 return NextResponse.json({message:"Ürün bilgileri güncellendi."});
}
