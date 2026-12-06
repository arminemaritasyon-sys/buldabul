import { NextRequest, NextResponse } from "next/server";
import { authenticateCustomer, database } from "../../../../lib/customer-auth";

export const runtime = "nodejs";
export async function GET(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const db = database();
    const orders = await db`
      SELECT o.id::text AS id, o.order_number, o.status, o.payment_status, o.subtotal,
        o.shipping_total, o.discount_total, o.grand_total, o.currency, o.customer_note, o.created_at,
        jsonb_build_object(
          'recipient_name', a.recipient_name, 'phone', a.phone, 'city', a.city,
          'district', a.district, 'neighborhood', a.neighborhood, 'address_line', a.address_line
        ) AS address,
        COALESCE((
          SELECT jsonb_agg(jsonb_build_object(
            'id', oi.id::text, 'product_title', oi.product_title, 'variant_title', oi.variant_title,
            'unit_price', oi.unit_price, 'quantity', oi.quantity, 'line_total', oi.line_total
          ) ORDER BY oi.id)
          FROM public.order_items oi WHERE oi.order_id = o.id
        ), '[]'::jsonb) AS items
      FROM public.orders o
      LEFT JOIN public.customer_addresses a ON a.id = o.address_id
      WHERE o.user_id = ${user.id}
      ORDER BY o.created_at DESC
      LIMIT 100
    `;
    return NextResponse.json({ items: orders });
  } catch (error) {
    console.error("customer orders GET", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
