import { NextRequest, NextResponse } from "next/server";
import { authenticateCustomer, customerCartId, database } from "../../../../lib/customer-auth";

export const runtime = "nodejs";
const stockOf = (payload: any, colorId = "", size = "") => {
  const stock = payload?.stok;
  if (stock?.tip === "tek") return Math.max(0, Number(stock.adet) || 0);
  if (stock?.tip === "matris" && stock.hucreler && typeof stock.hucreler === "object") {
    const cells = stock.hucreler as Record<string, unknown>;
    if (colorId || size) return Math.max(0, Number(cells[`${colorId || "_"}|${size || "_"}`]) || 0);
    return Object.values(cells).reduce((sum: number, value: any) => sum + Math.max(0, Number(value) || 0), 0);
  }
  return 0;
};
const variantKey = (colorId: string, size: string) => JSON.stringify({ colorId, size });

export async function GET(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const cartId = await customerCartId(user.id);
    const db = database();
    const rows = await db`
      SELECT ci.product_id, ci.color_id, ci.size, ci.quantity, p.payload,
        s.id AS store_id, s.name AS store_name, s.handle, s.avatar_url, pr.is_verified
      FROM public.seller_cart_items ci
      JOIN public.seller_catalog_products p ON p.id = ci.product_id
      JOIN public.creator_stores s ON s.id = p.store_id
      JOIN public.profiles pr ON pr.id = p.user_id
      WHERE ci.cart_id = ${cartId} AND p.status = 'yayinda' AND s.status = 'active'
      ORDER BY ci.created_at DESC
    `;
    return NextResponse.json({ items: rows.map((row: any) => ({
      ...row.payload,
      quantity: row.quantity,
      colorId: row.color_id,
      size: row.size,
      store: { id: row.store_id, name: row.store_name, handle: row.handle, avatar: row.avatar_url, verified: row.is_verified, is_verified: row.is_verified }
    })) });
  } catch (error) {
    console.error("customer cart GET", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const body = await req.json();
    const action = String(body.action || "add");
    const productId = String(body.productId || "");
    const colorId = String(body.colorId || "");
    const size = String(body.size || "");
    const key = variantKey(colorId, size);
    const cartId = await customerCartId(user.id);
    const db = database();

    if (action === "clear") {
      await db`DELETE FROM public.seller_cart_items WHERE cart_id = ${cartId}`;
      return NextResponse.json({ ok: true, items: [] });
    }
    if (!productId) return NextResponse.json({ error: "PRODUCT_REQUIRED" }, { status: 400 });
    if (action === "remove") {
      await db`DELETE FROM public.seller_cart_items WHERE cart_id = ${cartId} AND product_id = ${productId} AND variant_key = ${key}`;
      return NextResponse.json({ ok: true });
    }

    const products = await db`
      SELECT p.payload FROM public.seller_catalog_products p
      JOIN public.creator_stores s ON s.id = p.store_id
      WHERE p.id = ${productId} AND p.status = 'yayinda' AND s.status = 'active' LIMIT 1
    `;
    if (!products[0]) return NextResponse.json({ error: "PRODUCT_NOT_AVAILABLE" }, { status: 404 });
    const stock = stockOf(products[0].payload, colorId, size);
    if (stock <= 0) return NextResponse.json({ error: "OUT_OF_STOCK" }, { status: 409 });
    const requested = Math.floor(Number(body.quantity) || 1);
    if (requested < 1 || requested > stock) return NextResponse.json({ error: "INVALID_QUANTITY", stock }, { status: 400 });

    if (action === "quantity") {
      await db`UPDATE public.seller_cart_items SET quantity = ${requested}, updated_at = now() WHERE cart_id = ${cartId} AND product_id = ${productId} AND variant_key = ${key}`;
    } else if (action === "add") {
      await db`
        INSERT INTO public.seller_cart_items(cart_id, product_id, variant_key, color_id, size, quantity)
        VALUES (${cartId}, ${productId}, ${key}, ${colorId || null}, ${size || null}, ${requested})
        ON CONFLICT (cart_id, product_id, variant_key)
        DO UPDATE SET quantity = LEAST(${stock}, public.seller_cart_items.quantity + EXCLUDED.quantity), updated_at = now()
      `;
    } else return NextResponse.json({ error: "UNKNOWN_ACTION" }, { status: 400 });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("customer cart POST", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
