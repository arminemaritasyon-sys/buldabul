import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, ChevronRight, Store, Truck, ShieldCheck } from "lucide-react";
import { sql } from "@/lib/db";
import { money } from "@/lib/utils";
import { ProductGrid } from "@/components/product/ProductGrid";
import { AddToCart } from "@/components/product/AddToCart";
import type { Product } from "@/types";

export const dynamic = "force-dynamic";
async function getProduct(slug:string):Promise<any> {
 const rows=await sql`
  SELECT p.id::text AS id,p.slug,p.title,COALESCE(p.description,'') AS description,
   p.price::float8 AS price,p.compare_at_price::float8 AS "oldPrice",
   p.average_rating::float8 AS rating,p.review_count AS "reviewCount",p.total_sold AS sold,
   COALESCE(c.slug,p.metadata->>'category','') AS category,
   s.id::text AS "sellerId",s.name AS "sellerName",s.handle AS "sellerHandle",
   (SELECT url FROM public.product_media WHERE product_id=p.id AND media_type='image' ORDER BY sort_order LIMIT 1) AS image
  FROM public.products p JOIN public.creator_stores s ON s.id=p.store_id AND s.status='active'
  LEFT JOIN public.categories c ON c.id=p.category_id
  WHERE p.slug=${slug} AND p.status='active' LIMIT 1
 `;
 if(!rows.length||!rows[0].image)return null;
 const p=rows[0];
 const variants=await sql`SELECT id::text AS id,COALESCE(color,'Standart') AS color,COALESCE(size,title,'Standart') AS size,stock_quantity AS stock FROM public.product_variants WHERE product_id=${p.id}::uuid AND is_active=true ORDER BY created_at`;
 const reviews=await sql`SELECT r.id::text AS id,COALESCE(pr.display_name,'Alıcı') AS author,r.rating,r.title,r.body FROM public.reviews r LEFT JOIN public.profiles pr ON pr.id=r.user_id WHERE r.product_id=${p.id}::uuid AND r.status='published' ORDER BY r.created_at DESC LIMIT 20`;
 return {...p,variants,reviews};
}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
 const product=await getProduct((await params).slug);
 return {title:product?.title??"Ürün",description:product?.description??"Buldabul mağaza ürünü",openGraph:{images:product?.image?[product.image]:[]}};
}
export default async function ProductPage({params}:{params:Promise<{slug:string}>}) {
 const product=await getProduct((await params).slug);
 if(!product)notFound();
 const discount=product.oldPrice?Math.round((1-product.price/product.oldPrice)*100):0;
 const colors:string[]=[...new Set<string>(product.variants.map((v:any)=>String(v.color)).filter(Boolean))];
 const sizes:string[]=[...new Set<string>(product.variants.map((v:any)=>String(v.size)).filter(Boolean))];
 const relatedRows=await sql`
  SELECT p.id::text AS id,p.slug,p.title,COALESCE(p.description,'') AS description,p.price::float8 AS price,
   p.compare_at_price::float8 AS "oldPrice",p.average_rating::float8 AS rating,p.review_count AS "reviewCount",
   p.total_sold AS sold,COALESCE(c.slug,p.metadata->>'category','') AS category,s.id::text AS "sellerId",
   s.name AS "sellerName",s.handle AS "sellerHandle",
   (SELECT url FROM public.product_media WHERE product_id=p.id AND media_type='image' ORDER BY sort_order LIMIT 1) AS image,
   (SELECT json_agg(json_build_object('id',v.id::text,'color',COALESCE(v.color,'Standart'),'size',COALESCE(v.size,v.title,'Standart'),'stock',v.stock_quantity) ORDER BY v.created_at) FROM public.product_variants v WHERE v.product_id=p.id AND v.is_active=true) AS variants
  FROM public.products p JOIN public.creator_stores s ON s.id=p.store_id AND s.status='active'
  LEFT JOIN public.categories c ON c.id=p.category_id
  WHERE p.status='active' AND p.id<>${product.id}::uuid AND (COALESCE(c.slug,p.metadata->>'category','')=${product.category} OR p.store_id=${product.sellerId}::uuid)
  ORDER BY p.created_at DESC LIMIT 5
 `;
 const related:Product[]=relatedRows.filter((x:any)=>x.image).map((x:any)=>({...x,variants:x.variants||[],reviews:[],merchantName:x.sellerName,merchantUrl:"",source:"creator",sourceUpdatedAt:"",availability:"in_stock"}));
 return <main className="mx-auto max-w-[1120px] pb-10 pt-0 sm:px-5 sm:pt-5">
  <nav aria-label="Breadcrumb" className="mb-3 hidden items-center gap-1.5 text-[11px] text-[#888] sm:flex"><Link href="/" className="hover:text-brand">Ana sayfa</Link><ChevronRight size={13}/><Link href={"/kategori/"+product.category} className="hover:text-brand">Ürünler</Link><ChevronRight size={13}/><span className="max-w-[300px] truncate text-[#555]">{product.title}</span></nav>
  <div className="grid gap-0 md:grid-cols-[1.02fr_.98fr] md:gap-7">
   <section className="min-w-0"><div className="relative mx-auto aspect-[4/4.7] max-h-[680px] overflow-hidden bg-[#F8F8F8] sm:rounded-xl"><Image src={product.image} alt={product.title} fill priority sizes="(max-width:768px) 100vw,55vw" className="object-contain p-3 sm:p-5"/>{discount>0&&<span className="absolute left-4 top-4 rounded-full bg-[#E84C3D] px-3 py-2 text-[11px] font-extrabold text-white">%{discount} indirim</span>}</div><div className="flex items-center justify-center gap-2 border-b border-[#EEEEEE] bg-white py-3 text-[11px] text-[#777] sm:rounded-b-xl"><span className="flex items-center gap-1"><ShieldCheck size={14} className="text-[#168A59]"/> Güvenli sipariş</span><span className="text-[#DDD]">|</span><span className="flex items-center gap-1"><Truck size={14} className="text-[#168A59]"/> Kargo bilgisi siparişte</span></div></section>
   <section className="min-w-0 bg-white px-4 pb-4 pt-5 sm:rounded-xl sm:border sm:border-[#EEEEEE] sm:p-6">
    <Link href={"/magaza/"+product.sellerHandle} className="inline-flex items-center gap-1.5 text-[13px] font-extrabold text-[#333]"><Store size={15} className="text-[#888]"/>{product.sellerName}</Link>
    <h1 className="mt-3 text-[21px] font-semibold leading-[1.38] tracking-[-.35px] text-[#343434] sm:text-[25px]">{product.title}</h1>
    <div className="mt-3 flex items-center gap-2 text-[13px]"><b>{Number(product.rating).toFixed(1)}</b><span className="flex gap-0.5 text-[#F5B900]">{[1,2,3,4,5].map(n=><Star key={n} size={17} className={n<=Math.round(product.rating)?"fill-current":"text-[#E3E3E3]"}/>)}</span><span className="text-[#AAA]">· {product.reviewCount} değerlendirme</span></div>
    <div className="mt-5 border-y border-[#EEEEEE] py-4">{product.oldPrice&&<div className="flex items-center gap-2"><span className="text-sm text-[#999] line-through">{money(product.oldPrice)}</span><span className="rounded-sm bg-[#FFF0E9] px-1.5 py-0.5 text-[11px] font-bold text-[#D65F20]">%{discount} indirim</span></div>}<p className="mt-1 text-[28px] font-extrabold text-[#E66F18]">{money(product.price)}</p></div>
    {colors.length>0&&<div className="mt-4"><p className="text-[13px] font-bold text-[#333]">Renk seçenekleri</p><div className="mt-2 flex flex-wrap gap-2">{colors.map(color=><span key={color} className="rounded-md border border-[#E4E4E4] px-3 py-2 text-xs">{color}</span>)}</div></div>}
    {sizes.length>0&&<div className="mt-4"><p className="text-[13px] font-bold text-[#333]">Beden / seçenek</p><div className="mt-2 flex flex-wrap gap-2">{sizes.map(size=><span key={size} className="rounded-md border border-[#E4E4E4] px-3 py-2 text-xs">{size}</span>)}</div></div>}
    <div className="hidden md:block"><AddToCart productId={product.id} variantId={product.variants[0]?.id||""} price={product.price}/></div>
    <p className="mt-5 border-t border-[#EEEEEE] pt-4 text-[13px] leading-6 text-[#666]">{product.description}</p>
   </section>
  </div>
  <section id="degerlendirmeler" className="mx-3 mt-5 rounded-lg border border-[#EEEEEE] bg-white p-4 sm:mx-0 sm:p-6"><h2 className="text-lg font-extrabold text-[#292929]">Ürün değerlendirmeleri</h2>{product.reviews.length?product.reviews.map((review:any)=><article key={review.id} className="border-t border-[#F1F1F1] py-4"><b className="text-xs">{review.author}</b><span className="ml-2 text-xs text-[#B57B16]">★ {review.rating}/5</span><h3 className="mt-1 text-sm font-bold">{review.title}</h3><p className="mt-1 text-xs leading-5 text-[#666]">{review.body}</p></article>):<p className="py-6 text-sm text-[#888]">Henüz değerlendirme yok.</p>}</section>
  {related.length>0&&<section className="mx-3 mt-7 sm:mx-0"><h2 className="mb-3 text-lg font-extrabold text-[#292929]">Benzer ürünler</h2><ProductGrid items={related}/></section>}
  <div className="md:hidden"><AddToCart productId={product.id} variantId={product.variants[0]?.id||""} price={product.price}/></div>
 </main>;
}
