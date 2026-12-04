import {sql} from "@/lib/db";
import {ProductGrid} from "@/components/product/ProductGrid";
import type {Product} from "@/types";
export const dynamic="force-dynamic";
export default async function Search({searchParams}:{searchParams:Promise<{q?:string}>}){
 const q=(await searchParams).q?.trim()||"";
 const rows=await sql`
  SELECT p.id::text AS id,p.slug,p.title,COALESCE(p.description,'') AS description,p.price::float8 AS price,
   p.compare_at_price::float8 AS "oldPrice",p.average_rating::float8 AS rating,p.review_count AS "reviewCount",
   p.total_sold AS sold,COALESCE(c.slug,p.metadata->>'category','') AS category,s.id::text AS "sellerId",
   s.name AS "sellerName",s.handle AS "sellerHandle",
   (SELECT url FROM public.product_media WHERE product_id=p.id AND media_type='image' ORDER BY sort_order LIMIT 1) AS image,
   (SELECT json_agg(json_build_object('id',v.id::text,'color',COALESCE(v.color,'Standart'),'size',COALESCE(v.size,v.title,'Standart'),'stock',v.stock_quantity) ORDER BY v.created_at) FROM public.product_variants v WHERE v.product_id=p.id AND v.is_active=true) AS variants
  FROM public.products p JOIN public.creator_stores s ON s.id=p.store_id AND s.status='active'
  LEFT JOIN public.categories c ON c.id=p.category_id
  WHERE p.status='active' AND (${q}='' OR p.title ILIKE '%'||${q}||'%' OR COALESCE(p.description,'') ILIKE '%'||${q}||'%' OR s.name ILIKE '%'||${q}||'%')
  ORDER BY p.published_at DESC NULLS LAST,p.created_at DESC LIMIT 60
 `;
 const items:Product[]=rows.filter((p:any)=>p.image).map((p:any)=>({...p,variants:p.variants||[],reviews:[],merchantName:p.sellerName,merchantUrl:"",source:"creator",sourceUpdatedAt:"",availability:"in_stock"}));
 return <main className="mx-auto max-w-[1280px] px-3 pb-10 pt-7"><h1 className="mb-1 text-2xl font-extrabold">Arama sonuçları</h1><p className="mb-5 text-sm text-[#888]">“{q}” için {items.length} sonuç</p>{items.length?<ProductGrid items={items}/>:<div className="rounded-xl bg-white p-12 text-center text-sm text-[#888]">Aradığın ürünü bulamadık.</div>}</main>;
}