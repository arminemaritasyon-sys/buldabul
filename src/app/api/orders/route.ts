import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const {data}=await auth.getSession();
  const user=data?.user;
  if(!user) return NextResponse.json({error:"Siparişlerini görmek için giriş yapmalısın."},{status:401});
  try {
    const orders=await sql`
      SELECT o.id::text AS id, o.order_number AS "orderNumber", o.status,
        o.payment_status AS "paymentStatus", o.subtotal::float8 AS subtotal,
        o.shipping_total::float8 AS "shippingTotal", o.discount_total::float8 AS "discountTotal",
        o.grand_total::float8 AS "grandTotal", o.currency, o.created_at AS "createdAt",
        o.customer_note AS "customerNote",
        CASE WHEN a.id IS NOT NULL THEN jsonb_build_object(
          'recipientName',a.recipient_name,'city',a.city,'district',a.district,
          'neighborhood',a.neighborhood,'addressLine',a.address_line
        ) ELSE NULL END AS address,
        COALESCE((
          SELECT jsonb_agg(jsonb_build_object(
            'id',i.id::text,'title',i.product_title,'variant',i.variant_title,
            'quantity',i.quantity,'unitPrice',i.unit_price::float8,'lineTotal',i.line_total::float8,
            'image',(SELECT pm.url FROM public.product_media pm WHERE pm.product_id=i.product_id AND pm.media_type='image' ORDER BY pm.sort_order LIMIT 1)
          ) ORDER BY i.id)
          FROM public.order_items i WHERE i.order_id=o.id
        ),'[]'::jsonb) AS items
      FROM public.orders o
      LEFT JOIN public.customer_addresses a ON a.id=o.address_id
      WHERE o.user_id=${user.id}
      ORDER BY o.created_at DESC
      LIMIT 100
    `;
    return NextResponse.json({orders});
  } catch(error) {
    console.error("[orders] list failed",error);
    return NextResponse.json({error:"Siparişler şu anda yüklenemedi. Lütfen tekrar dene."},{status:500});
  }
}
