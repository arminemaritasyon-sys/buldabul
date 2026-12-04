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
  (SELECT count(*)::int FROM public.creator_videos v WHERE v.creator_id=s.owner_id AND v.status='published') AS "videoCount",
  (SELECT count(*)::int FROM public.products p JOIN public.product_variants pv ON pv.product_id=p.id AND pv.is_active=true WHERE p.store_id=s.id AND p.status='active' AND pv.stock_quantity<=5) AS "lowStockCount"
 FROM public.creator_stores s WHERE s.owner_id=${user.id} LIMIT 1
 `;
 if(!rows.length)return NextResponse.json({dashboard:null,recentOrders:[]});
 const recentOrders=await sql`SELECT o.id::text AS id,o.order_number AS "orderNumber",o.status,o.grand_total::float8 AS total,o.created_at AS "createdAt",count(oi.id)::int AS "itemCount" FROM public.orders o JOIN public.order_items oi ON oi.order_id=o.id WHERE oi.store_id=${rows[0].storeId} GROUP BY o.id ORDER BY o.created_at DESC LIMIT 5`;
 return NextResponse.json({dashboard:rows[0],recentOrders});
}
