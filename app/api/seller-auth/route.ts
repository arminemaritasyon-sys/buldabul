import {NextRequest,NextResponse} from "next/server";
import {cookies} from "next/headers";
import {neon} from "@neondatabase/serverless";
import {createHash,randomBytes,randomUUID,scryptSync,timingSafeEqual} from "node:crypto";

export const runtime="nodejs";
const COOKIE="buldabul_seller_session";
const DAYS=30;
const db=()=>{if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL_MISSING");return neon(process.env.DATABASE_URL)};
const digest=(v:string)=>createHash("sha256").update(v).digest("hex");
const passwordHash=(password:string)=>{const salt=randomBytes(16).toString("hex");return salt+":"+scryptSync(password,salt,64).toString("hex")};
const passwordMatches=(password:string,stored:string)=>{const [salt,hash]=stored.split(":");if(!salt||!hash)return false;const actual=scryptSync(password,salt,64);const expected=Buffer.from(hash,"hex");return actual.length===expected.length&&timingSafeEqual(actual,expected)};
const cookieOptions={httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax" as const,path:"/",maxAge:DAYS*24*60*60};
function toSeller(row:any){
 const saved=row.seller_data&&typeof row.seller_data==="object"?row.seller_data:{};
 const parts=String(row.display_name||"Satıcı").trim().split(/\s+/);
 return {id:String(row.id),ad:parts[0]||"Satıcı",soyad:parts.slice(1).join(" "),email:row.email,telefon:row.phone||"",kullaniciadi:row.handle||"",magazaAdi:row.store_name||"Mağazam",avatar:row.avatar_url||null,kapak:row.cover_url||null,bio:row.bio||"",etiketler:[],sosyal:{},takipciAraligi:"<10B",ticari:{tur:"sahis",unvan:"",vergiDairesi:"",vergiNo:"",il:"Antalya",ilce:"Kepez",acikAdres:"",eposta:row.email},kargo:{kargoyaVermeSuresi:"1-2 iş günü",iade:"14 gün içinde kolay iade"},tatil:{aktif:false},durum:row.store_status==="suspended"?"askida":"onaylandi",onboardingAdim:4,onaylariKabul:{saticiSozlesmesi:true,aydinlatma:true,ticariIleti:false,tarih:row.created_at},createdAt:row.created_at,updatedAt:row.updated_at,...saved,ticari:{tur:"sahis",unvan:"",vergiDairesi:"",vergiNo:"",il:"Antalya",ilce:"Kepez",acikAdres:"",eposta:row.email,...(saved.ticari||{})},kargo:{kargoyaVermeSuresi:"1-2 iş günü",iade:"14 gün içinde kolay iade",...(saved.kargo||{})},tatil:{aktif:false,...(saved.tatil||{})}};
}
async function sellerForToken(token:string){
 const sql=db();
 const rows=await sql`SELECT p.id,p.display_name,p.username,p.avatar_url,p.phone,p.bio,u.email,s.name AS store_name,s.handle,s.avatar_url AS store_avatar,s.cover_url,s.status AS store_status,s.seller_data,u.created_at,p.updated_at FROM public.seller_sessions ss JOIN public.seller_accounts u ON u.user_id=ss.user_id JOIN public.profiles p ON p.id=u.user_id JOIN public.creator_stores s ON s.owner_id=p.id WHERE ss.token_hash=${digest(token)} AND ss.expires_at>now() LIMIT 1`;
 return rows[0]?toSeller({...rows[0],avatar_url:rows[0].store_avatar||rows[0].avatar_url}):null;
}
async function current(){
 const jar=await cookies();const token=jar.get(COOKIE)?.value;
 if(!token)return null;
 return sellerForToken(token);
}
export async function GET(){
 try{const seller=await current();return NextResponse.json({ok:true,seller});}
 catch(e){return NextResponse.json({ok:false,error:"SERVER_ERROR"},{status:500});}
}
export async function POST(req:NextRequest){
 try{
  const body=await req.json();const action=String(body.action||"");const sql=db();
  if(action==="register"){
   const ad=String(body.ad||"").trim(),soyad=String(body.soyad||"").trim(),email=String(body.email||"").trim().toLowerCase(),phone=String(body.telefon||"").replace(/\D/g,""),password=String(body.password||"");
   if(!ad||!soyad||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||phone.length<10||password.length<8||!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(password)||!/[0-9]/.test(password))return NextResponse.json({ok:false,error:"INVALID_INPUT"},{status:400});
   const id=randomUUID(),storeId=randomUUID(),handle="satici-"+id.replace(/-/g,"").slice(0,12),token=randomBytes(32).toString("hex"),name=ad+" "+soyad,hash=passwordHash(password);
   const rows=await sql`WITH p AS (INSERT INTO public.profiles(id,display_name,username,phone,role,is_verified) VALUES (${id},${name},${handle},${phone},'creator',false) RETURNING id), a AS (INSERT INTO public.seller_accounts(user_id,password_hash,email,phone) SELECT id,${hash},${email},${phone} FROM p RETURNING user_id), s AS (INSERT INTO public.creator_stores(id,owner_id,name,handle,status) SELECT ${storeId},user_id,${"Mağaza "+ad},${handle},'active' FROM a RETURNING owner_id), x AS (INSERT INTO public.seller_sessions(token_hash,user_id,expires_at) SELECT ${digest(token)},user_id,now()+interval '30 days' FROM a RETURNING user_id) SELECT p.id FROM p JOIN a ON a.user_id=p.id JOIN s ON s.owner_id=p.id JOIN x ON x.user_id=p.id`;
   if(!rows.length)throw new Error("REGISTER_FAILED");
   const response=NextResponse.json({ok:true,seller:await sellerForToken(token)});
   response.cookies.set(COOKIE,token,cookieOptions);return response;
  }
  if(action==="login"){
   const identifier=String(body.identifier||"").trim().toLowerCase(),digits=identifier.replace(/\\D/g,""),password=String(body.password||"");
   const rows=await sql`SELECT a.user_id,a.password_hash FROM public.seller_accounts a JOIN public.profiles p ON p.id=a.user_id JOIN public.creator_stores s ON s.owner_id=p.id WHERE lower(a.email)=${identifier} OR a.phone=${digits} OR lower(s.handle)=${identifier} LIMIT 1`;
   if(!rows[0]||!passwordMatches(password,rows[0].password_hash))return NextResponse.json({ok:false,error:"INVALID_CREDENTIALS"},{status:401});
   const token=randomBytes(32).toString("hex");
   await sql`INSERT INTO public.seller_sessions(token_hash,user_id,expires_at) VALUES (${digest(token)},${rows[0].user_id},now()+interval '30 days')`;
   const response=NextResponse.json({ok:true,seller:await sellerForToken(token)});response.cookies.set(COOKIE,token,cookieOptions);return response;
  }
  if(action==="logout"){
   const token=(await cookies()).get(COOKIE)?.value;if(token)await sql`DELETE FROM public.seller_sessions WHERE token_hash=${digest(token)}`;
   const response=NextResponse.json({ok:true});response.cookies.set(COOKIE,"",{...cookieOptions,maxAge:0});return response;
  }
  return NextResponse.json({ok:false,error:"UNKNOWN_ACTION"},{status:400});
 }catch(e:any){
  const message=String(e?.message||"");
  if(message.includes("seller_accounts_email_key")||message.includes("seller_accounts_email"))return NextResponse.json({ok:false,error:"EMAIL_EXISTS"},{status:409});
  if(message.includes("seller_accounts_phone_key")||message.includes("seller_accounts_phone"))return NextResponse.json({ok:false,error:"PHONE_EXISTS"},{status:409});
  if(message.includes("profiles_phone_key"))return NextResponse.json({ok:false,error:"PHONE_EXISTS"},{status:409});
  if(message.includes("profiles_username_key")||message.includes("creator_stores_handle_key"))return NextResponse.json({ok:false,error:"USERNAME_TAKEN"},{status:409});
  return NextResponse.json({ok:false,error:"SERVER_ERROR"},{status:500});
 }
}
