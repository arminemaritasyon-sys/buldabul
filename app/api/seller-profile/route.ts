import {NextRequest,NextResponse} from "next/server";
import {cookies} from "next/headers";
import {neon} from "@neondatabase/serverless";
import {createHash} from "node:crypto";
export const runtime="nodejs";
const COOKIE="buldabul_seller_session";
const db=()=>{if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL_MISSING");return neon(process.env.DATABASE_URL)};
async function owner(){const token=(await cookies()).get(COOKIE)?.value;if(!token)return null;const hash=createHash("sha256").update(token).digest("hex");const sql=db();const rows=await sql`SELECT s.id,s.owner_id,s.seller_data FROM public.seller_sessions ss JOIN public.creator_stores s ON s.owner_id=ss.user_id WHERE ss.token_hash=${hash} AND ss.expires_at>now() LIMIT 1`;return rows[0]||null}
export async function PATCH(req:NextRequest){
 try{
  const s=await owner();if(!s)return NextResponse.json({error:"UNAUTHENTICATED"},{status:401});
  const body=await req.json();
  const allowed=["ad","soyad","email","telefon","kullaniciadi","magazaAdi","avatar","kapak","bio","etiketler","sosyal","takipciAraligi","ticari","kargo","tatil","onboardingAdim","onaylariKabul"];
  const patch=Object.fromEntries(Object.entries(body).filter(([k])=>allowed.includes(k)));
  if(!Object.keys(patch).length)return NextResponse.json({error:"EMPTY_UPDATE"},{status:400});
  const sql=db();
  const rows=await sql`UPDATE public.creator_stores SET seller_data=COALESCE(seller_data,'{}'::jsonb)||${JSON.stringify(patch)}::jsonb, name=COALESCE(${typeof patch.magazaAdi==="string"?patch.magazaAdi:null},name), handle=COALESCE(${typeof patch.kullaniciadi==="string"?patch.kullaniciadi:null},handle), bio=COALESCE(${typeof patch.bio==="string"?patch.bio:null},bio), avatar_url=COALESCE(${typeof patch.avatar==="string"?patch.avatar:null},avatar_url), cover_url=COALESCE(${typeof patch.kapak==="string"?patch.kapak:null},cover_url), updated_at=now() WHERE id=${s.id} RETURNING seller_data`;
  return NextResponse.json({ok:true,data:rows[0]?.seller_data||{}});
 }catch(e){return NextResponse.json({error:"SAVE_FAILED"},{status:500})}
}
