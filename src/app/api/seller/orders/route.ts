import {NextRequest,NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {sql} from "@/lib/db";
export const dynamic="force-dynamic";
export async function GET(){
 const {data}=await auth.getSession();const user=data?.user;if(!user)return NextResponse.json({error:"Giriş yapmalısın."},{status:401});
 const rows=await sql`
 SELECT o.id::text AS id,o.order_number AS "orderNumber",o.status,o.payment_status AS "paymentStatus",o.grand_total::float8 AS total,o.created_at AS "createdAt",
  ca.recipient_name AS "recipientName",ca.phone,ca.city,ca.district,ca.neighborhood,ca.address_line AS "addressLine",
  json_agg(json_build_object('title',oi.product_title,'variant',oi.variant_title,'quantity',oi.quantity,'unitPrice',oi.unit_price,'lineTotal',oi.line_total) ORDER BY oi.id) AS items
 FROM public.orders o JOIN public.order_items oi ON oi.order_id=o.id
 LEFT JOIN public.customer_addresses ca ON ca.id=o.address_id
 WHERE oi.store_id IN (SELECT id FROM public.creator_stores WHERE owner_id=${user.id})
 GROUP BY o.id,ca.id ORDER BY o.created_at DESC LIMIT 100
 `;
 return NextResponse.json({orders:rows});
}
export async function PATCH(request:NextRequest){
 const {data}=await auth.getSession();const user=data?.user;if(!user)return NextResponse.json({error:"Giriş yapmalısın."},{status:401});
 let body:any;try{body=await request.json();}catch{return NextResponse.json({error:"Bilgiler okunamadı."},{status:400});}
 const id=String(body.orderId||"");const status=String(body.status||"");
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["confirmed","processing","shipped","delivered","cancelled"].includes(status))return NextResponse.json({error:"Sipariş durumu geçersiz."},{status:400});
 const rows=await sql`
 UPDATE public.orders o SET status=${status},updated_at=now()
 WHERE o.id=${id}::uuid AND EXISTS(
  SELECT 1 FROM public.order_items oi JOIN public.creator_stores s ON s.id=oi.store_id
  WHERE oi.order_id=o.id AND s.owner_id=${user.id}
 ) AND NOT EXISTS(
  SELECT 1 FROM public.order_items oi WHERE oi.order_id=o.id AND oi.store_id NOT IN (SELECT id FROM public.creator_stores WHERE owner_id=${user.id})
 )
 RETURNING id::text AS id,status
 `;
 if(!rows.length)return NextResponse.json({error:"Bu sipariş güncellenemedi."},{status:409});
 return NextResponse.json({order:rows[0]});
}
