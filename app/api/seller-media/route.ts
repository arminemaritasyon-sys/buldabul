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
 try{const uid=await userId();if(!uid)return new NextResponse(null,{status:401});const id=req.nextUrl.searchParams.get("id");if(!id)return new NextResponse(null,{status:400});const sql=db();const rows=await sql`SELECT mime_type,object_key FROM public.seller_media WHERE id=${id} AND user_id=${uid} LIMIT 1`;if(!rows[0])return new NextResponse(null,{status:404});if(rows[0].object_key)await s3().send(new HeadObjectCommand({Bucket:bucket(),Key:String(rows[0].object_key)}));return new NextResponse(null,{status:200,headers:{"Content-Type":String(rows[0].mime_type)}})}
 catch(e){console.error("seller-media HEAD",e);return new NextResponse(null,{status:404})}
}
export async function GET(req:NextRequest){
 try{const id=req.nextUrl.searchParams.get("id");if(!id)return NextResponse.json({error:"MISSING_ID"},{status:400});const uid=await userId();const sql=db();const rows=uid?await sql`SELECT mime_type,data,object_key FROM public.seller_media WHERE id=${id} AND (user_id=${uid} OR is_public=true) LIMIT 1`:await sql`SELECT mime_type,data,object_key FROM public.seller_media WHERE id=${id} AND is_public=true LIMIT 1`;if(!rows[0])return NextResponse.json({error:"NOT_FOUND"},{status:404});let data:Uint8Array;if(rows[0].object_key){const object=await s3().send(new GetObjectCommand({Bucket:bucket(),Key:String(rows[0].object_key)}));data=await object.Body!.transformToByteArray()}else data=Buffer.from(rows[0].data as Uint8Array);const body=Buffer.from(data);return new NextResponse(body,{headers:{"Content-Type":String(rows[0].mime_type||"application/octet-stream"),"Cache-Control":"private, no-store","Content-Length":String(body.length)}})}
 catch(e){console.error("seller-media GET",e);return NextResponse.json({error:"READ_FAILED"},{status:500})}
}
export async function DELETE(req:NextRequest){
 try{const uid=await userId();if(!uid)return NextResponse.json({error:"UNAUTHENTICATED"},{status:401});const id=req.nextUrl.searchParams.get("id");if(!id)return NextResponse.json({error:"MISSING_ID"},{status:400});const sql=db();const rows=await sql`SELECT object_key FROM public.seller_media WHERE id=${id} AND user_id=${uid} LIMIT 1`;if(rows[0]?.object_key)await s3().send(new DeleteObjectCommand({Bucket:bucket(),Key:String(rows[0].object_key)}));await sql`DELETE FROM public.seller_media WHERE id=${id} AND user_id=${uid}`;return NextResponse.json({ok:true})}
 catch(e){console.error("seller-media DELETE",e);return NextResponse.json({error:"DELETE_FAILED"},{status:500})}
}
