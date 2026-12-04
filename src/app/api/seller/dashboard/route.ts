import {NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {sql} from "@/lib/db";
export const dynamic="force-dynamic";
export async function GET(){
 const {data}=await auth.getSession();const user=data?.user;if(!user)return NextResponse.json({error:"Giriş yapmalısın."},{status:401});
 const rows=await sql`
 SELECT s.id::text AS "storeId",s.name,s.handle,s.status,
  (SELECT count(*)::int FROM public.products p WHERE p.store_id=s.id) AS "productCount",
  (SELECT count(*)::int FROM public.products p WHERE p.store_id=s.id AND p.status='active') AS "activeProducts",
  (SELECT count(*)::int FROM public.order_items oi JOIN public.orders o ON o.id=oi.order_id WHERE oi.store_id=s.id) AS "orderCount",
  (SELECT count(*)::int FROM public.order_items oi JOIN public.orders o ON o.id=oi.order_id WHERE oi.store_id=s.id AND o.status IN ('pending','confirmed','processing')) AS "openOrders",
  (SELECT COALESCE(sum(oi.line_total),0)::float8 FROM public.order_items oi JOIN public.orders o ON o.id=oi.order_id WHERE oi.store_id=s.id AND o.status<>'cancelled') AS "grossSales",
  (SELECT count(*)::int FROM public.creator_videos v WHERE v.creator_id=s.owner_id AND v.status='published') AS "videoCount"
 FROM public.creator_stores s WHERE s.owner_id=${user.id} LIMIT 1
 `;
 return NextResponse.json({dashboard:rows[0]||null});
}
