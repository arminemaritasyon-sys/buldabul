import {NextRequest,NextResponse} from "next/server";
import {cookies} from "next/headers";
import {neon} from "@neondatabase/serverless";
import {createHash,randomUUID} from "node:crypto";
import {S3Client,PutObjectCommand,GetObjectCommand,HeadObjectCommand,DeleteObjectCommand,PutBucketCorsCommand} from "@aws-sdk/client-s3";
import {getSignedUrl} from "@aws-sdk/s3-request-presigner";
export const runtime="nodejs";
const COOKIE="buldabul_seller_session";
const db=()=>{if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL_MISSING");return neon(process.env.DATABASE_URL)};
const bucket=()=>process.env.NEON_MEDIA_BUCKET||"buldabul-video-private";
const s3=()=>new S3Client({region:process.env.AWS_REGION||"us-east-1",endpoint:process.env.AWS_ENDPOINT_URL_S3,forcePathStyle:true,credentials:{accessKeyId:process.env.AWS_ACCESS_KEY_ID||"",secretAccessKey:process.env.AWS_SECRET_ACCESS_KEY||""}});
async function userId(){const token=(await cookies()).get(COOKIE)?.value;if(!token)return null;const hash=createHash("sha256").update(token).digest("hex");const sql=db();const rows=await sql`SELECT user_id FROM public.seller_sessions WHERE token_hash=${hash} AND expires_at>now() LIMIT 1`;return rows[0]?.user_id?String(rows[0].user_id):null}
export async function POST(req:NextRequest){
 try{
  const uid=await userId();if(!uid)return NextResponse.json({error:"UNAUTHENTICATED"},{status:401});
  const sql=db();
  if(req.headers.get("content-type")?.includes("application/json")){
   const body=await req.json();const size=Number(body.size||0);const mime=String(body.mimeType||"application/octet-stream");
   if(!Number.isFinite(size)||size<=0)return NextResponse.json({error:"INVALID_FILE"},{status:400});
   const id="vid-"+randomUUID();const key="seller/"+uid+"/videos/"+id;
   await sql`INSERT INTO public.seller_media(id,user_id,mime_type,data,object_key) VALUES (${id},${uid},${mime},${new Uint8Array()},${key})`;
   await s3().send(new PutBucketCorsCommand({Bucket:bucket(),CORSConfiguration:{CORSRules:[{AllowedOrigins:["*"],AllowedMethods:["PUT","GET","HEAD"],AllowedHeaders:["*"],ExposeHeaders:["ETag"],MaxAgeSeconds:3600}]}}));
   const command=new PutObjectCommand({Bucket:bucket(),Key:key,ContentType:mime});
   const uploadUrl=await getSignedUrl(s3(),command,{expiresIn:900});
   return NextResponse.json({id,uploadUrl,headers:{"Content-Type":mime}});
  }
  const form=await req.formData();const file=form.get("file");if(!(file instanceof File)||file.size===0)return NextResponse.json({error:"INVALID_FILE"},{status:400});
  const formMime=String(form.get("mimeType")||"");const mime=file.type||formMime||"application/octet-stream";const id=(mime.startsWith("video/")?"vid-":mime.startsWith("image/")?"img-":"media-")+randomUUID();const bytes=Buffer.from(await file.arrayBuffer());
  await sql`INSERT INTO public.seller_media(id,user_id,mime_type,data) VALUES (${id},${uid},${mime},${bytes})`;
  return NextResponse.json({id});
 }catch(e){console.error("seller-media POST",e);return NextResponse.json({error:"UPLOAD_FAILED"},{status:500})}
}
export async function HEAD(req:NextRequest){
 try{
  const id=req.nextUrl.searchParams.get("id");if(!id)return new NextResponse(null,{status:400});
  const uid=await userId(),sql=db();
  const rows=await sql`SELECT mime_type,object_key,is_public FROM public.seller_media WHERE id=${id} AND (is_public=true OR user_id=${uid||""}) LIMIT 1`;
  if(!rows[0])return new NextResponse(null,{status:404});
  let size=0;if(rows[0].object_key){const head=await s3().send(new HeadObjectCommand({Bucket:bucket(),Key:String(rows[0].object_key)}));size=Number(head.ContentLength||0)}else{const meta=await sql`SELECT octet_length(data)::int AS size FROM public.seller_media WHERE id=${id} LIMIT 1`;size=Number(meta[0]?.size||0)}
  const cache=rows[0].is_public?"public, max-age=86400, s-maxage=604800, immutable":"private, no-store";
  return new NextResponse(null,{status:200,headers:{"Content-Type":String(rows[0].mime_type),"Content-Length":String(size),"Accept-Ranges":"bytes","Cache-Control":cache}});
 }catch(e){console.error("seller-media HEAD",e);return new NextResponse(null,{status:404})}
}
export async function GET(req:NextRequest){
 try{
  const id=req.nextUrl.searchParams.get("id");if(!id)return NextResponse.json({error:"MISSING_ID"},{status:400});
  const uid=await userId(),sql=db();
  const rows=await sql`SELECT mime_type,object_key,is_public FROM public.seller_media WHERE id=${id} AND (is_public=true OR user_id=${uid||""}) LIMIT 1`;
  if(!rows[0])return NextResponse.json({error:"NOT_FOUND"},{status:404});
  const mime=String(rows[0].mime_type||"application/octet-stream");
  const cache=rows[0].is_public?"public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000, immutable":"private, no-store";
  let objectKey=rows[0].object_key?String(rows[0].object_key):"";
  // Move legacy public product photos out of Postgres bytea on first read.
  // Subsequent requests are served from object storage instead of repeatedly
  // transferring multi-megabyte image blobs through the database/API.
  if(!objectKey&&rows[0].is_public&&mime.startsWith("image/")){
   const legacy=await sql`SELECT data FROM public.seller_media WHERE id=${id} LIMIT 1`;
   const bytes=Buffer.from(legacy[0]?.data as Uint8Array||new Uint8Array());
   if(bytes.length){
    objectKey="seller/public/images/"+id;
    await s3().send(new PutObjectCommand({Bucket:bucket(),Key:objectKey,Body:bytes,ContentType:mime,CacheControl:"public, max-age=31536000, immutable"}));
    await sql`UPDATE public.seller_media SET object_key=${objectKey} WHERE id=${id} AND object_key IS NULL`;
   }
  }
  if(objectKey){
   const url=await getSignedUrl(s3(),new GetObjectCommand({Bucket:bucket(),Key:objectKey,ResponseCacheControl:rows[0].is_public?"public, max-age=31536000, immutable":"private, no-store"}),{expiresIn:900});
   return NextResponse.redirect(url,{status:307,headers:{"Cache-Control":rows[0].is_public?"public, max-age=86400, s-maxage=604800, immutable":"private, no-store","Content-Type":mime}});
  }
  const meta=await sql`SELECT octet_length(data)::int AS total FROM public.seller_media WHERE id=${id} LIMIT 1`;
  const total=Number(meta[0]?.total||0),range=req.headers.get("range");
  if(range){
   const match=/^bytes=(\\d*)-(\\d*)$/.exec(range);if(!match)return new NextResponse(null,{status:416,headers:{"Content-Range":`bytes */${total}`}});
   let first=match[1]?Number(match[1]):Math.max(0,total-Number(match[2]||0));let last=match[2]?Number(match[2]):total-1;
   if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first<0||last<first||first>=total)return new NextResponse(null,{status:416,headers:{"Content-Range":`bytes */${total}`}});
   last=Math.min(last,total-1);const length=last-first+1;
   const chunk=await sql`SELECT substring(data from ${first+1} for ${length}) AS data FROM public.seller_media WHERE id=${id} LIMIT 1`;
   const body=Buffer.from(chunk[0]?.data as Uint8Array||new Uint8Array());
   return new NextResponse(body,{status:206,headers:{"Content-Type":mime,"Content-Length":String(body.length),"Content-Range":`bytes ${first}-${last}/${total}`,"Accept-Ranges":"bytes","Cache-Control":cache}});
  }
  const data=await sql`SELECT data FROM public.seller_media WHERE id=${id} LIMIT 1`;
  const body=Buffer.from(data[0]?.data as Uint8Array||new Uint8Array());
  return new NextResponse(body,{headers:{"Content-Type":mime,"Content-Length":String(body.length),"Accept-Ranges":"bytes","Cache-Control":cache}});
 }catch(e){console.error("seller-media GET",e);return NextResponse.json({error:"READ_FAILED"},{status:500})}
}
export async function DELETE(req:NextRequest){
 try{const uid=await userId();if(!uid)return NextResponse.json({error:"UNAUTHENTICATED"},{status:401});const id=req.nextUrl.searchParams.get("id");if(!id)return NextResponse.json({error:"MISSING_ID"},{status:400});const sql=db();const rows=await sql`SELECT object_key FROM public.seller_media WHERE id=${id} AND user_id=${uid} LIMIT 1`;if(rows[0]?.object_key)await s3().send(new DeleteObjectCommand({Bucket:bucket(),Key:String(rows[0].object_key)}));await sql`DELETE FROM public.seller_media WHERE id=${id} AND user_id=${uid}`;return NextResponse.json({ok:true})}
 catch(e){console.error("seller-media DELETE",e);return NextResponse.json({error:"DELETE_FAILED"},{status:500})}
}
