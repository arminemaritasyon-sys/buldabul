import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";

export const dynamic="force-dynamic";
async function currentUser(){const {data}=await auth.getSession();return data?.user||null;}

export async function GET(){
 const user=await currentUser();if(!user)return NextResponse.json({error:"Satış alanını açmak için giriş yapmalısın."},{status:401});
 const rows=await sql`SELECT id::text AS id,name,handle,bio,category,status,avatar_url AS "avatarUrl",created_at AS "createdAt" FROM public.creator_stores WHERE owner_id=${user.id} LIMIT 1`;
 return NextResponse.json({store:rows[0]||null});
}

export async function POST(request:Request){
 const user=await currentUser();if(!user)return NextResponse.json({error:"Satış alanını açmak için giriş yapmalısın."},{status:401});
 let body:any;try{body=await request.json();}catch{return NextResponse.json({error:"Form bilgileri okunamadı."},{status:400});}
 const name=typeof body.name==="string"?body.name.trim().slice(0,80):"";
 const bio=typeof body.bio==="string"?body.bio.trim().slice(0,300):"";
 const category=typeof body.category==="string"?body.category.trim().slice(0,60):"";
 const requested=typeof body.handle==="string"?body.handle.toLowerCase().trim():"";
 const base=(requested||user.name||user.email?.split("@")[0]||"magaza").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,28);
 const handle=base||("magaza-"+user.id.slice(-6).toLowerCase());
 if(name.length<2)return NextResponse.json({error:"Mağaza adı en az 2 karakter olmalı."},{status:400});
 if(handle.length<3)return NextResponse.json({error:"Mağaza bağlantısı en az 3 karakter olmalı."},{status:400});
 try{
  await sql`INSERT INTO public.profiles(id,display_name,role) VALUES(${user.id},${name},'creator') ON CONFLICT(id) DO UPDATE SET role='creator',updated_at=now()`;\n  const existing=await sql`SELECT id::text AS id,owner_id AS "ownerId" FROM public.creator_stores WHERE handle=${handle} AND owner_id<>${user.id} LIMIT 1`;
  if(existing.length)return NextResponse.json({error:"Bu mağaza bağlantısı kullanılıyor. Başka bir bağlantı dene."},{status:409});
  const rows=await sql`
   INSERT INTO public.creator_stores(owner_id,name,handle,bio,category,status)
   VALUES(${user.id},${name},${handle},${bio||null},${category||null},'active')
   ON CONFLICT(owner_id) DO UPDATE SET name=EXCLUDED.name,handle=EXCLUDED.handle,bio=EXCLUDED.bio,category=EXCLUDED.category,status='active',updated_at=now()
   RETURNING id::text AS id,name,handle,bio,category,status,avatar_url AS "avatarUrl",created_at AS "createdAt"
  `;
  await sql`UPDATE public.profiles SET role='creator',updated_at=now() WHERE id=${user.id}`;
  return NextResponse.json({store:rows[0],message:"Mağazan açıldı. Artık ürünlerini ekleyebilirsin."});
 }catch(error:any){
  if(error?.code==="23505")return NextResponse.json({error:"Bu mağaza bağlantısı kullanılıyor. Başka bir bağlantı dene."},{status:409});
  console.error("[seller] store activation failed",error);
  return NextResponse.json({error:"Mağazan şu anda açılamadı. Tekrar dene."},{status:500});
 }
}
