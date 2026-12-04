import {notFound} from "next/navigation";
import Image from "next/image";
import {sql} from "@/lib/db";
import {ProductGrid} from "@/components/product/ProductGrid";
import type {Product} from "@/types";
export const dynamic="force-dynamic";
export default async function Store({params}:{params:Promise<{handle:string}>}){
 const handle=(await params).handle;
 const stores=await sql`
  SELECT s.id::text AS id,s.name,s.handle,s.bio,s.category,s.avatar_url AS avatar,s.cover_url AS cover,
   COALESCE(pr.avatar_url,'') AS "ownerAvatar",COALESCE(pr.display_name,s.name) AS "ownerName"
  FROM public.creator_stores s LEFT JOIN public.profiles pr ON pr.id=s.owner_id
  WHERE s.handle=${handle} AND s.status='active' LIMIT 1
 `;
 if(!stores.length)notFound();
 const seller=stores[0];
 const rows=await sql`
  SELECT p.id::text AS id,p.slug,p.title,COALESCE(p.description,'') AS description,p.price::float8 AS price,
   p.compare_at_price::float8 AS "oldPrice",p.average_rating::float8 AS rating,p.review_count AS "reviewCount",
   p.total_sold AS sold,COALESCE(c.slug,p.metadata->>'category','') AS category,s.id::text AS "sellerId",
   s.name AS "sellerName",s.handle AS "sellerHandle",
   (SELECT url FROM public.product_media WHERE product_id=p.id AND media_type='image' ORDER BY sort_order LIMIT 1) AS image,
   (SELECT json_agg(json_build_object('id',v.id::text,'color',COALESCE(v.color,'Standart'),'size',COALESCE(v.size,v.title,'Standart'),'stock',v.stock_quantity) ORDER BY v.created_at) FROM public.product_variants v WHERE v.product_id=p.id AND v.is_active=true) AS variants
  FROM public.products p JOIN public.creator_stores s ON s.id=p.store_id
  LEFT JOIN public.categories c ON c.id=p.category_id
  WHERE p.store_id=${seller.id}::uuid AND p.status='active'
  ORDER BY p.published_at DESC NULLS LAST,p.created_at DESC
 `;
 const products:Product[]=rows.filter((p:any)=>p.image).map((p:any)=>({...p,variants:p.variants||[],reviews:[],merchantName:p.sellerName,merchantUrl:"",source:"creator",sourceUpdatedAt:"",availability:"in_stock"}));
 return <main className="mx-auto max-w-[1180px] pb-10">
  <section className="relative flex min-h-[190px] items-end overflow-hidden bg-[#242424] sm:min-h-[250px]">
   {seller.cover&&<Image src={seller.cover} alt="" fill priority sizes="100vw" className="object-cover opacity-50"/>}
   <div className="relative z-10 flex w-full items-center gap-3 p-4 text-white sm:p-7">
    <div className="flex h-[64px] w-[64px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#F27A1A] text-xl font-extrabold">{seller.avatar||seller.ownerAvatar?<img src={seller.avatar||seller.ownerAvatar} alt="" className="h-full w-full object-cover"/>:seller.name.slice(0,1).toLocaleUpperCase("tr-TR")}</div>
    <div className="min-w-0"><h1 className="truncate text-xl font-extrabold sm:text-2xl">{seller.name}</h1><p className="mt-1 text-xs text-white/75">{seller.bio||"Buldabul mağazası"}</p></div>
   </div>
  </section>
  <section className="px-3 pt-5 sm:px-5"><div className="mb-4 flex items-end justify-between"><div><p className="text-[10px] font-bold tracking-[.12em] text-[#E8751C]">MAĞAZA</p><h2 className="mt-1 text-xl font-extrabold text-[#292929]">Ürünler</h2></div><span className="text-xs text-[#888]">{products.length} ürün</span></div>{products.length?<ProductGrid items={products}/>:<div className="rounded-xl border border-[#EAEAEA] bg-white py-16 text-center text-sm text-[#888]">Bu mağazada henüz yayında ürün yok.</div>}</section>
 </main>;
}
