import {NextRequest,NextResponse} from "next/server";
import {cookies} from "next/headers";
import {neon} from "@neondatabase/serverless";
import {createHash} from "node:crypto";
export const runtime="nodejs";
const COOKIE="buldabul_seller_session";
const db=()=>{if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL_MISSING");return neon(process.env.DATABASE_URL)};
async function uid(){const token=(await cookies()).get(COOKIE)?.value;if(!token)return null;const sql=db();const rows=await sql`SELECT user_id FROM public.seller_sessions WHERE token_hash=${createHash("sha256").update(token).digest("hex")} AND expires_at>now() LIMIT 1`;return rows[0]?.user_id?String(rows[0].user_id):null}
async function storeFor(user:string){const sql=db();const rows=await sql`SELECT id,name,handle,status FROM public.creator_stores WHERE owner_id=${user} LIMIT 1`;return rows[0]||null}
async function mediaVisibility(user:string,ids:string[],visible:boolean){if(!ids.length)return;const sql=db();await sql`UPDATE public.seller_media SET is_public=${visible} WHERE user_id=${user} AND id=ANY(${ids})`}
export async function GET(req:NextRequest){
 try{
  const action=req.nextUrl.searchParams.get("action")||"";
  if(action==="public"){
   const kind=req.nextUrl.searchParams.get("kind")||"products",q=(req.nextUrl.searchParams.get("q")||"").trim().toLowerCase(),sql=db();
   if(kind==="product"){
    const id=req.nextUrl.searchParams.get("id")||"",rows=await sql`SELECT p.payload,s.id AS store_id,s.name AS store_name,s.handle,s.avatar_url,s.cover_url,s.bio,pr.is_verified FROM public.seller_catalog_products p JOIN public.creator_stores s ON s.id=p.store_id JOIN public.profiles pr ON pr.id=p.user_id WHERE p.id=${id} AND p.status='yayinda' AND s.status='active' LIMIT 1`;
    if(!rows[0])return NextResponse.json({item:null},{status:404});
    const x:any=rows[0];return NextResponse.json({item:{...x.payload,store:{id:x.store_id,name:x.store_name,handle:x.handle,avatar:x.avatar_url,cover:x.cover_url,bio:x.bio,verified:x.is_verified}}},{headers:{"Cache-Control":"public, max-age=15, s-maxage=60, stale-while-revalidate=300"}});
   }
   if(kind==="products"||kind==="search"){
    const rows=await sql`SELECT p.payload,p.published_at,s.id AS store_id,s.name AS store_name,s.handle,s.avatar_url,s.cover_url,s.bio,pr.is_verified FROM public.seller_catalog_products p JOIN public.creator_stores s ON s.id=p.store_id JOIN public.profiles pr ON pr.id=p.user_id WHERE p.status='yayinda' AND s.status='active' AND ( ${q}='' OR lower(p.payload->>'ad') LIKE ${'%'+q+'%'} OR lower(p.payload->>'marka') LIKE ${'%'+q+'%'} OR lower(s.name) LIKE ${'%'+q+'%'} OR lower(s.handle) LIKE ${'%'+q+'%'} ) ORDER BY p.published_at DESC LIMIT 80`;
    return NextResponse.json({items:rows.map((r:any)=>({ ...r.payload, store:{id:r.store_id,name:r.store_name,handle:r.handle,avatar:r.avatar_url,cover:r.cover_url,bio:r.bio,verified:r.is_verified,is_verified:r.is_verified} }))},{headers:{"Cache-Control":"public, max-age=15, s-maxage=60, stale-while-revalidate=300"}});
   }
   if(kind==="videos"){
    const rows=await sql`SELECT v.payload,v.published_at,s.id AS store_id,s.name AS store_name,s.handle,s.avatar_url,s.cover_url,pr.is_verified,linked.payload AS product_payload FROM public.seller_catalog_videos v JOIN public.creator_stores s ON s.id=v.store_id JOIN public.profiles pr ON pr.id=v.user_id LEFT JOIN LATERAL (SELECT p.payload FROM public.seller_catalog_products p WHERE p.id=(v.payload->'urunIdleri'->>0) AND p.store_id=v.store_id AND p.status='yayinda' LIMIT 1) linked ON true WHERE v.status='yayinda' AND s.status='active' AND v.payload->'yukleme'->>'durum'='tamam' AND ( ${q}='' OR lower(v.payload->>'aciklama') LIKE ${'%'+q+'%'} OR lower(s.name) LIKE ${'%'+q+'%'} OR lower(s.handle) LIKE ${'%'+q+'%'} ) ORDER BY v.published_at DESC LIMIT 60`;
    return NextResponse.json({items:rows.map((r:any)=>({...r.payload,product:r.product_payload||null,store:{id:r.store_id,name:r.store_name,handle:r.handle,avatar:r.avatar_url,cover:r.cover_url,verified:r.is_verified,is_verified:r.is_verified}}))},{headers:{"Cache-Control":"public, max-age=15, s-maxage=60, stale-while-revalidate=300"}});
   }
   if(kind==="stores"){
    const rows=await sql`SELECT s.id,s.name,s.handle,s.bio,s.avatar_url,s.cover_url,s.category,pr.is_verified,pr.display_name,COUNT(DISTINCT p.id)::int AS product_count,COUNT(DISTINCT v.id)::int AS video_count FROM public.creator_stores s JOIN public.profiles pr ON pr.id=s.owner_id LEFT JOIN public.seller_catalog_products p ON p.store_id=s.id AND p.status='yayinda' LEFT JOIN public.seller_catalog_videos v ON v.store_id=s.id AND v.status='yayinda' WHERE s.status='active' AND ( ${q}='' OR lower(s.name) LIKE ${'%'+q+'%'} OR lower(s.handle) LIKE ${'%'+q+'%'} OR lower(coalesce(s.bio,'')) LIKE ${'%'+q+'%'} ) GROUP BY s.id,pr.is_verified,pr.display_name ORDER BY product_count DESC,video_count DESC,s.created_at DESC LIMIT 40`;
    return NextResponse.json({items:rows},{headers:{"Cache-Control":"public, max-age=15, s-maxage=60, stale-while-revalidate=300"}});
   }
   return NextResponse.json({error:"UNKNOWN_KIND"},{status:400});
  }
  const user=await uid();if(!user)return NextResponse.json({error:"UNAUTHENTICATED"},{status:401});
  const store=await storeFor(user);if(!store)return NextResponse.json({error:"STORE_NOT_FOUND"},{status:404});
  if(action==="products"){const sql=db();const rows=await sql`SELECT payload FROM public.seller_catalog_products WHERE user_id=${user} ORDER BY updated_at DESC`;return NextResponse.json({items:rows.map((x:any)=>x.payload)})}
  if(action==="videos"){const sql=db();const rows=await sql`SELECT payload FROM public.seller_catalog_videos WHERE user_id=${user} ORDER BY updated_at DESC`;return NextResponse.json({items:rows.map((x:any)=>x.payload)})}
  return NextResponse.json({error:"UNKNOWN_ACTION"},{status:400});
 }catch(e){console.error("seller-content GET",e);return NextResponse.json({error:"SERVER_ERROR"},{status:500})}
}
export async function POST(req:NextRequest){
 try{
  const user=await uid();if(!user)return NextResponse.json({error:"UNAUTHENTICATED"},{status:401});
  const store=await storeFor(user);if(!store)return NextResponse.json({error:"STORE_NOT_FOUND"},{status:404});
  const body=await req.json(),kind=String(body.kind||""),payload=body.payload;if(!payload||typeof payload!=="object"||!payload.id)return NextResponse.json({error:"INVALID_PAYLOAD"},{status:400});
  const sql=db(),id=String(payload.id),status=String(payload.durum||"taslak");
  if(kind==="product"){
   if(!["taslak","yayinda","gizli"].includes(status))return NextResponse.json({error:"INVALID_STATUS"},{status:400});
   await sql`INSERT INTO public.seller_catalog_products(id,user_id,store_id,status,payload,updated_at,published_at) VALUES (${id},${user},${store.id},${status},${JSON.stringify(payload)}::jsonb,now(),CASE WHEN ${status}='yayinda' THEN coalesce((${payload.yayinTarihi||null})::timestamptz,now()) ELSE NULL END) ON CONFLICT(id) DO UPDATE SET status=excluded.status,payload=excluded.payload,updated_at=now(),published_at=CASE WHEN excluded.status='yayinda' THEN coalesce(public.seller_catalog_products.published_at,now()) ELSE NULL END WHERE public.seller_catalog_products.user_id=excluded.user_id`;
   const media=(payload.gorseller||[]).map((x:any)=>String(x.id));await mediaVisibility(user,media,status==="yayinda");
  }else if(kind==="video"){
   if(!["taslak","yayinda","gizli"].includes(status))return NextResponse.json({error:"INVALID_STATUS"},{status:400});
   await sql`INSERT INTO public.seller_catalog_videos(id,user_id,store_id,status,payload,updated_at,published_at) VALUES (${id},${user},${store.id},${status},${JSON.stringify(payload)}::jsonb,now(),CASE WHEN ${status}='yayinda' THEN coalesce((${payload.yayinTarihi||null})::timestamptz,now()) ELSE NULL END) ON CONFLICT(id) DO UPDATE SET status=excluded.status,payload=excluded.payload,updated_at=now(),published_at=CASE WHEN excluded.status='yayinda' THEN coalesce(public.seller_catalog_videos.published_at,now()) ELSE NULL END WHERE public.seller_catalog_videos.user_id=excluded.user_id`;
   const media=[payload.yukleme?.dosyaId,payload.kapak?.dosyaId].filter(Boolean).map(String);await mediaVisibility(user,media,status==="yayinda"&&payload.yukleme?.durum==="tamam");
  }else return NextResponse.json({error:"UNKNOWN_KIND"},{status:400});
  return NextResponse.json({ok:true,payload});
 }catch(e){console.error("seller-content POST",e);return NextResponse.json({error:"SAVE_FAILED"},{status:500})}
}
