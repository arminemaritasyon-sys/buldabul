import {NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {sql} from "@/lib/db";
export const dynamic="force-dynamic";

type JsonRecord = Record<string, unknown>;
const isRecord = (value: unknown): value is JsonRecord => typeof value === "object" && value !== null && !Array.isArray(value);
export async function POST(request:Request){
 const {data}=await auth.getSession();const user=data?.user;
 if(!user)return NextResponse.json({error:"Sipariş vermek için giriş yapmalısın."},{status:401});
 let parsed: unknown;try{parsed=await request.json();}catch{return NextResponse.json({error:"Sipariş bilgileri okunamadı."},{status:400});}
 const body = isRecord(parsed) ? parsed : {}; const a = isRecord(body.address) ? body.address : {}; const items = Array.isArray(body.items) ? body.items : [];
 const recipientName=String(a.recipientName||"").trim().slice(0,100),phone=String(a.phone||"").trim().slice(0,30),city=String(a.city||"").trim().slice(0,80),district=String(a.district||"").trim().slice(0,80),neighborhood=String(a.neighborhood||"").trim().slice(0,100),addressLine=String(a.addressLine||"").trim().slice(0,500);
 if(!recipientName||!phone||!city||!district||!addressLine||!items.length||items.length>30)return NextResponse.json({error:"Teslimat bilgilerini ve sepetindeki ürünleri kontrol et."},{status:400});
 const normalized=items.map((item: unknown)=>{const x=isRecord(item)?item:{};return {product_id:String(x.productId||""),variant_id:String(x.variantId||""),quantity:Math.max(0,Math.min(99,Math.floor(Number(x.quantity)||0)))};});
 if(normalized.some((item)=>!item.product_id||!item.variant_id||!item.quantity))return NextResponse.json({error:"Sepetindeki ürünlerden biri geçersiz. Sepetini yenile."},{status:400});
 try{
  const payload=JSON.stringify(normalized);
  const rows=await sql`
   WITH profile_row AS (
    INSERT INTO public.profiles(id,display_name,role)
    VALUES(${user.id},${recipientName},'customer')
    ON CONFLICT(id) DO UPDATE SET display_name=COALESCE(NULLIF(public.profiles.display_name,''),EXCLUDED.display_name),updated_at=now()
    RETURNING id
   ), input AS (
    SELECT * FROM jsonb_to_recordset(${payload}::jsonb) AS x(product_id uuid,variant_id uuid,quantity integer)
   ), locked AS MATERIALIZED (
    SELECT i.product_id,i.variant_id,i.quantity,p.store_id,p.title,p.price,
      COALESCE(v.title,concat_ws(' ',v.color,v.size),'Standart') AS variant_title,v.stock_quantity
    FROM input i JOIN public.products p ON p.id=i.product_id AND p.status='active'
    JOIN public.creator_stores s ON s.id=p.store_id AND s.status='active'
    JOIN public.product_variants v ON v.id=i.variant_id AND v.product_id=p.id AND v.is_active=true
    WHERE v.stock_quantity>=i.quantity
    FOR UPDATE OF v
   ), totals AS (
    SELECT (SELECT count(*) FROM input) AS requested_count,count(*) AS matched_count,
      COALESCE(sum(price*quantity),0)::numeric AS subtotal FROM locked
   ), address_row AS (
    INSERT INTO public.customer_addresses(user_id,recipient_name,phone,city,district,neighborhood,address_line,is_default)
    SELECT ${user.id},${recipientName},${phone},${city},${district},NULLIF(${neighborhood},''),${addressLine},false
    FROM totals,profile_row WHERE requested_count=matched_count AND requested_count>0
    RETURNING id
   ), order_row AS (
    INSERT INTO public.orders(order_number,user_id,address_id,status,payment_status,subtotal,shipping_total,discount_total,grand_total,currency,customer_note)
    SELECT nextval('public.orders_order_number_seq'),${user.id},address_row.id,'pending','unpaid',totals.subtotal,0,0,totals.subtotal,'TRY',NULLIF(${String(body.note||"").trim().slice(0,500)},'')
    FROM totals,address_row WHERE requested_count=matched_count AND requested_count>0
    RETURNING id,order_number,grand_total
   ), order_lines AS (
    INSERT INTO public.order_items(order_id,product_id,variant_id,store_id,product_title,variant_title,unit_price,quantity,line_total)
    SELECT order_row.id,locked.product_id,locked.variant_id,locked.store_id,locked.title,locked.variant_title,locked.price,locked.quantity,locked.price*locked.quantity
    FROM order_row CROSS JOIN locked RETURNING order_id
   ), stock_update AS (
    UPDATE public.product_variants v SET stock_quantity=v.stock_quantity-locked.quantity
    FROM locked,order_row WHERE v.id=locked.variant_id RETURNING v.id
   ), payment_row AS (
    INSERT INTO public.payments(order_id,provider,amount,currency,status)
    SELECT id,'cash_on_delivery',grand_total,'TRY','pending' FROM order_row RETURNING order_id
   )
   SELECT id::text AS id,order_number AS "orderNumber",grand_total::float8 AS total FROM order_row
  `;
  if(!rows.length)return NextResponse.json({error:"Ürünlerden biri stokta kalmamış veya satıştan kaldırılmış. Sepetini güncelle."},{status:409});
  return NextResponse.json({order:rows[0],message:"Siparişin alındı. Ödeme teslimat sırasında yapılacak."},{status:201});
 }catch(error){console.error("[checkout] order creation failed",error);return NextResponse.json({error:"Sipariş oluşturulamadı. Lütfen tekrar dene."},{status:500});}
}
