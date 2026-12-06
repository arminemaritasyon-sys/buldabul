import { NextRequest, NextResponse } from "next/server";
import { authenticateCustomer, database } from "../../../../lib/customer-auth";

export const runtime = "nodejs";
const shape = (row: any) => ({
  priceDrop: !!row.price_drop, backInStock: !!row.back_in_stock, newVideo: !!row.new_video,
  marketingEmail: !!row.marketing_email, marketingSms: !!row.marketing_sms,
  marketingUpdatedAt: row.marketing_updated_at || null
});

export async function GET(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const db = database();
    const rows = await db`
      INSERT INTO public.customer_notification_preferences(user_id)
      VALUES (${user.id})
      ON CONFLICT (user_id) DO UPDATE SET user_id = EXCLUDED.user_id
      RETURNING price_drop, back_in_stock, new_video, marketing_email, marketing_sms, marketing_updated_at
    `;
    return NextResponse.json({ prefs: shape(rows[0]) });
  } catch (error) {
    console.error("customer notification preferences GET", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const body = await req.json();
    const priceDrop = typeof body.priceDrop === "boolean" ? body.priceDrop : null;
    const backInStock = typeof body.backInStock === "boolean" ? body.backInStock : null;
    const newVideo = typeof body.newVideo === "boolean" ? body.newVideo : null;
    const marketingEmail = typeof body.marketingEmail === "boolean" ? body.marketingEmail : null;
    const marketingSms = typeof body.marketingSms === "boolean" ? body.marketingSms : null;
    const marketingChanged = marketingEmail !== null || marketingSms !== null;
    const db = database();
    const rows = await db`
      INSERT INTO public.customer_notification_preferences(user_id, price_drop, back_in_stock, new_video, marketing_email, marketing_sms, marketing_updated_at)
      VALUES (${user.id}, COALESCE(${priceDrop}, true), COALESCE(${backInStock}, true), COALESCE(${newVideo}, true), COALESCE(${marketingEmail}, false), COALESCE(${marketingSms}, false), CASE WHEN ${marketingChanged} THEN now() ELSE NULL END)
      ON CONFLICT (user_id) DO UPDATE SET
        price_drop = COALESCE(${priceDrop}, customer_notification_preferences.price_drop),
        back_in_stock = COALESCE(${backInStock}, customer_notification_preferences.back_in_stock),
        new_video = COALESCE(${newVideo}, customer_notification_preferences.new_video),
        marketing_email = COALESCE(${marketingEmail}, customer_notification_preferences.marketing_email),
        marketing_sms = COALESCE(${marketingSms}, customer_notification_preferences.marketing_sms),
        marketing_updated_at = CASE WHEN ${marketingChanged} THEN now() ELSE customer_notification_preferences.marketing_updated_at END,
        updated_at = now()
      RETURNING price_drop, back_in_stock, new_video, marketing_email, marketing_sms, marketing_updated_at
    `;
    return NextResponse.json({ prefs: shape(rows[0]) });
  } catch (error) {
    console.error("customer notification preferences PUT", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
