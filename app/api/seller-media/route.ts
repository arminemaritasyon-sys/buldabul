import {NextRequest,NextResponse} from "next/server";
import {cookies} from "next/headers";
import {neon} from "@neondatabase/serverless";
import {createHash,randomUUID} from "node:crypto";
export const runtime="nodejs";
const COOKIE="buldabul_seller_session";
const db=()=>{if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL_MISSING");return neon(process.env.DATABASE_URL)};
async function userId(){const token=(await cookies()).get(COOKIE)?.value;if(!token)return null;const hash=createHash("sha256").update(token).digest("hex");const sql=db();const rows=await sql`SELECT user_id FROM public.seller_sessions WHERE token_hash=${hash} AND expires_at>now() LIMIT 1`;return rows[0]?.user_id?String(rows[0].user_id):null}
export async function POST(req:NextRequest){
 try{const uid=await userId();if(!uid)return NextResponse.json({error:"UNAUTHENTICATED"},{status:401});const form=await req.formData();const file=form.get("file");if(!(file instanceof File)||file.size===0)return NextResponse.json({error:"INVALID_FILE"},{status:400});const formMime=String(form.get("mimeType")||"");const mime=file.type||formMime||"application/octet-stream";const id=(mime.startsWith("video/")?"vid-":mime.startsWith("image/")?"img-":"media-")+randomUUID();const bytes=Buffer.from(await file.arrayBuffer());const sql=db();await sql`INSERT INTO public.seller_media(id,user_id,mime_type,data) VALUES (${id},${uid},${mime},${bytes})`;return NextResponse.json({id})}
 catch(e){return NextResponse.json({error:"UPLOAD_FAILED"},{status:500})}
}
export async function HEAD(req:NextRequest){
 try{const uid=await userId();if(!uid)return new NextResponse(null,{status:401});const id=req.nextUrl.searchParams.get("id");if(!id)return new NextResponse(null,{status:400});const sql=db();const rows=await sql`SELECT mime_type FROM public.seller_media WHERE id=${id} AND user_id=${uid} LIMIT 1`;return new NextResponse(null,{status:rows[0]?200:404,headers:rows[0]?{"Content-Type":String(rows[0].mime_type)}:undefined})}
 catch{return new NextResponse(null,{status:500})}
}
export async function GET(req:NextRequest){
 try{const uid=await userId();if(!uid)return NextResponse.json({error:"UNAUTHENTICATED"},{status:401});const id=req.nextUrl.searchParams.get("id");if(!id)return NextResponse.json({error:"MISSING_ID"},{status:400});const sql=db();const rows=await sql`SELECT mime_type,data FROM public.seller_media WHERE id=${id} AND user_id=${uid} LIMIT 1`;if(!rows[0])return NextResponse.json({error:"NOT_FOUND"},{status:404});const data=Buffer.from(rows[0].data as Uint8Array);return new NextResponse(data,{headers:{"Content-Type":String(rows[0].mime_type||"application/octet-stream"),"Cache-Control":"private, no-store","Content-Length":String(data.length)}})}
 catch(e){return NextResponse.json({error:"READ_FAILED"},{status:500})}
}
export async function DELETE(req:NextRequest){
 try{const uid=await userId();if(!uid)return NextResponse.json({error:"UNAUTHENTICATED"},{status:401});const id=req.nextUrl.searchParams.get("id");if(!id)return NextResponse.json({error:"MISSING_ID"},{status:400});const sql=db();await sql`DELETE FROM public.seller_media WHERE id=${id} AND user_id=${uid}`;return NextResponse.json({ok:true})}
 catch(e){return NextResponse.json({error:"DELETE_FAILED"},{status:500})}
}
