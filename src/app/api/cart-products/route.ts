import {NextRequest,NextResponse} from "next/server";
import {sql} from "@/lib/db";
export const dynamic="force-dynamic";
export async function GET(request:NextRequest){
 const ids=(request.nextUrl.searchParams.get("ids")||"").split(",").filter(x=>/^[0-9a-f-]{36}$/i.test(x)).slice(0,30);
 if(!ids.length)return NextResponse.json({products:[]});
 const rows=await sql`
  SELECT p.id::text AS id,p.slug,p.title,p.price::float8 AS price,
   (SELECT url FROM public.product_media WHERE product_id=p.id AND media_type='image' ORDER BY sort_order LIMIT 1) AS image,
   s.name AS "storeName",s.handle AS "storeHandle",
   (SELECT json_agg(json_build_object('id',v.id::text,'stock',v.stock_quantity,'title',COALESCE(v.title,concat_ws(' ',v.color,v.size),'Standart')) ORDER BY v.created_at) FROM public.product_variants v WHERE v.product_id=p.id AND v.is_active=true) AS variants
  FROM public.products p JOIN public.creator_stores s ON s.id=p.store_id AND s.status='active'
  WHERE p.id::text=ANY(${ids}::text[]) AND p.status='active'
 `;
 return NextResponse.json({products:rows});
}
