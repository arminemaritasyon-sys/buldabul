import {NextRequest,NextResponse} from "next/server";
import {cookies} from "next/headers";
import {neon} from "@neondatabase/serverless";
import {createHash,randomUUID} from "node:crypto";
import sharp from "sharp";
import {S3Client,PutObjectCommand,GetObjectCommand,HeadObjectCommand,HeadBucketCommand,DeleteObjectCommand} from "@aws-sdk/client-s3";
import {getSignedUrl} from "@aws-sdk/s3-request-presigner";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const COOKIE="buldabul_seller_session";
const db=()=>{if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL_MISSING");return neon(process.env.DATABASE_URL)};
const bucket=()=>process.env.NEON_MEDIA_BUCKET||"buldabul-video-private";
const s3=()=>new S3Client({region:process.env.AWS_REGION||"us-east-1",endpoint:process.env.AWS_ENDPOINT_URL_S3,forcePathStyle:true,credentials:{accessKeyId:process.env.AWS_ACCESS_KEY_ID||"",secretAccessKey:process.env.AWS_SECRET_ACCESS_KEY||""}});
const r2Bucket=()=>process.env.CLOUDFLARE_R2_BUCKET||"buldabul-media";
let r2Client:S3Client|null=null;
let r2Check:Promise<void>|null=null;
const r2=()=>{const account=String(process.env.CLOUDFLARE_R2_ACCOUNT_ID||"").trim().toLowerCase();const accessKeyId=String(process.env.CLOUDFLARE_R2_ACCESS_KEY_ID||"").trim();const secretAccessKey=String(process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY||"").trim();if(!/^[a-f0-9]{32}$/.test(account)||!accessKeyId||!secretAccessKey)throw new Error("CLOUDFLARE_R2_NOT_CONFIGURED");if(!r2Client)r2Client=new S3Client({region:"auto",endpoint:`https://${account}.r2.cloudflarestorage.com`,credentials:{accessKeyId,secretAccessKey},maxAttempts:2});return r2Client};
async function ensureR2(){if(!r2Check){r2Check=r2().send(new HeadBucketCommand({Bucket:r2Bucket()})).then(()=>undefined).catch(e=>{r2Check=null;r2Client=null;const account=String(process.env.CLOUDFLARE_R2_ACCOUNT_ID||"").trim().toLowerCase();console.error("seller-media R2 bucket check failed",{code:(e as {code?:string;name?:string})?.code||"UNKNOWN",host:account?`${account}.r2.cloudflarestorage.com`:"missing-account"});throw new Error("R2_STORAGE_UNAVAILABLE")})}await r2Check}
const mediaClient=(key:string)=>key.startsWith("r2/")?r2():s3();
const mediaBucket=(key:string)=>key.startsWith("r2/")?r2Bucket():bucket();
async function userId(){const token=(await cookies()).get(COOKIE)?.value;if(!token)return null;const hash=createHash("sha256").update(token).digest("hex");const sql=db();const rows=await sql`SELECT user_id FROM public.seller_sessions WHERE token_hash=${hash} AND expires_at>now() LIMIT 1`;return rows[0]?.user_id?String(rows[0].user_id):null}
const publicCache="public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000, immutable";
export async function POST(req:NextRequest){
 const requestId=randomUUID();let stage="AUTHENTICATION";
 try{
  const uid=await userId();if(!uid)return NextResponse.json({error:"UNAUTHENTICATED"},{status:401});
  const sql=db();
  if(req.headers.get("content-type")?.includes("application/json")){
   const body=await req.json();const size=Number(body.size||0);const mime=String(body.mimeType||"application/octet-stream");const isImage=mime.startsWith("image/");
   if(!Number.isFinite(size)||size<=0||size>25*1024*1024)return NextResponse.json({error:"INVALID_FILE"},{status:400});
   try{await ensureR2()}catch{return NextResponse.json({error:"R2_STORAGE_UNAVAILABLE"},{status:503})}
   const id=(isImage?"img-":"vid-")+randomUUID();const extension=mime==="image/jpeg"?"jpg":mime==="image/png"?"png":"webp";const key="r2/"+(isImage?"seller/public/images/"+id+"."+extension:"seller/"+uid+"/videos/"+id);
   const uploadUrl=await getSignedUrl(r2(),new PutObjectCommand({Bucket:r2Bucket(),Key:key,ContentType:mime}),{expiresIn:900});
   let thumbnailUploadUrl:string|undefined;
   if(isImage)thumbnailUploadUrl=await getSignedUrl(r2(),new PutObjectCommand({Bucket:r2Bucket(),Key:key+".thumb.webp",ContentType:String(body.thumbnailMimeType||"image/webp")}),{expiresIn:900});
   await sql`INSERT INTO public.seller_media(id,user_id,mime_type,data,object_key) VALUES (${id},${uid},${mime},${new Uint8Array()},${key})`;
   return NextResponse.json({id,uploadUrl,thumbnailUploadUrl,headers:{"Content-Type":mime}});
  }
  stage="READ_MULTIPART_FORM";
  const form=await req.formData();const file=form.get("file");if(!(file instanceof File)||file.size===0)return NextResponse.json({error:"INVALID_FILE"},{status:400});
  const formMime=String(form.get("mimeType")||"");const mime=file.type||formMime||"application/octet-stream";
  if(mime.startsWith("image/")){
   stage="IMAGE_VALIDATE";
   if(file.size>25*1024*1024)return NextResponse.json({error:"INVALID_FILE"},{status:400});
   try{
    stage="R2_BUCKET_CHECK";await ensureR2();
    stage="IMAGE_DECODE_AND_RESIZE";
    const id="img-"+randomUUID();const source=Buffer.from(await file.arrayBuffer());
    const main=await sharp(source,{limitInputPixels:40000000}).rotate().resize({width:2000,height:2000,fit:"inside",withoutEnlargement:true}).webp({quality:84,effort:4}).toBuffer();
    const thumb=await sharp(main).resize({width:480,height:600,fit:"cover",position:"attention"}).webp({quality:76,effort:4}).toBuffer();
    const key="r2/seller/public/images/"+id+".webp";
    stage="R2_WRITE_ORIGINAL_AND_THUMBNAIL";
    await Promise.all([
     r2().send(new PutObjectCommand({Bucket:r2Bucket(),Key:key,Body:main,ContentType:"image/webp",CacheControl:"public, max-age=31536000, immutable"})),
     r2().send(new PutObjectCommand({Bucket:r2Bucket(),Key:key+".thumb.webp",Body:thumb,ContentType:"image/webp",CacheControl:"public, max-age=31536000, immutable"}))
    ]);
    try{stage="DATABASE_INSERT";await sql`INSERT INTO public.seller_media(id,user_id,mime_type,data,object_key) VALUES (${id},${uid},'image/webp',${new Uint8Array()},${key})`}
    catch(e){await Promise.allSettled([r2().send(new DeleteObjectCommand({Bucket:r2Bucket(),Key:key})),r2().send(new DeleteObjectCommand({Bucket:r2Bucket(),Key:key+".thumb.webp"}))]);throw e}
    return NextResponse.json({id});
   }catch(e){const err=e as any;console.error("seller-media image upload failed",{requestId,stage,code:err?.code||"UNKNOWN",name:err?.name||"Error",message:err?.message||String(e)});return NextResponse.json({error:stage==="R2_BUCKET_CHECK"?"R2_STORAGE_UNAVAILABLE":"IMAGE_PROCESS_OR_STORAGE_FAILED",stage,requestId,detail:err?.message||String(e),errorName:err?.name||"Error",errorCode:err?.code||null},{status:stage==="R2_BUCKET_CHECK"?503:500})}
  }
  const isVideo=mime.startsWith("video/")||/\.(mp4|mov|m4v|webm)$/i.test(file.name||"");
  if(isVideo){
   if(file.size>150*1024*1024)return NextResponse.json({error:"VIDEO_TOO_LARGE",message:"Video en fazla 150 MB olabilir."},{status:413});
   try{
    await ensureR2();
    const extension=(file.name||"").split(".").pop()?.toLowerCase()||"mp4";
    const videoMime=mime.startsWith("video/")?mime:extension==="mov"?"video/quicktime":extension==="webm"?"video/webm":"video/mp4";
    const id="vid-"+randomUUID();const key="r2/seller/"+uid+"/videos/"+id+"."+extension;
    const bytes=Buffer.from(await file.arrayBuffer());
    await r2().send(new PutObjectCommand({Bucket:r2Bucket(),Key:key,Body:bytes,ContentType:videoMime}));
    try{await sql`INSERT INTO public.seller_media(id,user_id,mime_type,data,object_key) VALUES (${id},${uid},${videoMime},${new Uint8Array()},${key})`}
    catch(e){await r2().send(new DeleteObjectCommand({Bucket:r2Bucket(),Key:key}));throw e}
    return NextResponse.json({id});
   }catch(e){console.error("seller-media video upload failed",{code:(e as {code?:string;name?:string})?.code||"UNKNOWN",name:(e as {name?:string})?.name||"Error"});return NextResponse.json({error:"VIDEO_STORAGE_UNAVAILABLE",message:"Video depolama alanına kaydedilemedi."},{status:503})}
  }
  const id="media-"+randomUUID();const bytes=Buffer.from(await file.arrayBuffer());
  await sql`INSERT INTO public.seller_media(id,user_id,mime_type,data) VALUES (${id},${uid},${mime},${bytes})`;
  return NextResponse.json({id});
 }catch(e){const err=e as any;console.error("seller-media POST failed",{requestId,stage,code:err?.code||"UNKNOWN",name:err?.name||"Error",message:err?.message||String(e)});return NextResponse.json({error:"UPLOAD_FAILED",stage,requestId,detail:err?.message||String(e),errorName:err?.name||"Error",errorCode:err?.code||null},{status:500})}
}
export async function HEAD(req:NextRequest){
 try{
  const id=req.nextUrl.searchParams.get("id");if(!id)return new NextResponse(null,{status:400});
  const uid=await userId(),sql=db();
  const rows=await sql`SELECT mime_type,object_key,is_public FROM public.seller_media WHERE id=${id} AND (is_public=true OR user_id=${uid||""}) LIMIT 1`;
  if(!rows[0])return new NextResponse(null,{status:404});
  const key=String(rows[0].object_key||"");let size=0,mime=String(rows[0].mime_type);
  if(key){const target=req.nextUrl.searchParams.get("variant")==="thumb"?key+".thumb.webp":key;try{const head=await mediaClient(key).send(new HeadObjectCommand({Bucket:mediaBucket(key),Key:target}));size=Number(head.ContentLength||0);mime=String(head.ContentType||mime)}catch{const head=await mediaClient(key).send(new HeadObjectCommand({Bucket:mediaBucket(key),Key:key}));size=Number(head.ContentLength||0);mime=String(head.ContentType||mime)}}
  else{const meta=await sql`SELECT octet_length(data)::int AS size FROM public.seller_media WHERE id=${id} LIMIT 1`;size=Number(meta[0]?.size||0)}
  return new NextResponse(null,{status:200,headers:{"Content-Type":mime,"Content-Length":String(size),"Accept-Ranges":"bytes","Cache-Control":rows[0].is_public?publicCache:"private, no-store"}});
 }catch(e){console.error("seller-media HEAD",e);return new NextResponse(null,{status:404})}
}
export async function GET(req:NextRequest){
 try{
  const id=req.nextUrl.searchParams.get("id");if(!id)return NextResponse.json({error:"MISSING_ID"},{status:400});
  const uid=await userId(),sql=db();
  const rows=await sql`SELECT mime_type,object_key,is_public FROM public.seller_media WHERE id=${id} AND (is_public=true OR user_id=${uid||""}) LIMIT 1`;
  if(!rows[0])return NextResponse.json({error:"NOT_FOUND"},{status:404});
  let mime=String(rows[0].mime_type||"application/octet-stream"),objectKey=String(rows[0].object_key||"");
  // Convert legacy JPEG/PNG files (whether still in bytea or in the old object key) once.
  if(rows[0].is_public&&mime.startsWith("image/")&&mime!=="image/webp"){
   let source:Buffer;
   if(objectKey){
    const oldObject=await mediaClient(objectKey).send(new GetObjectCommand({Bucket:mediaBucket(objectKey),Key:objectKey}));
    source=Buffer.from(await (oldObject.Body?.transformToByteArray()||Promise.resolve(new Uint8Array())));
   }else{
    const legacy=await sql`SELECT data FROM public.seller_media WHERE id=${id} LIMIT 1`;
    source=Buffer.from(legacy[0]?.data as Uint8Array||new Uint8Array());
   }
   if(source.length){
    const main=await sharp(source,{limitInputPixels:40000000}).rotate().resize({width:1600,height:1600,fit:"inside",withoutEnlargement:true}).webp({quality:82,effort:4}).toBuffer();
    const thumb=await sharp(main).resize({width:480,height:600,fit:"cover",position:"attention"}).webp({quality:74,effort:4}).toBuffer();
    objectKey="r2/seller/public/images/"+id+".webp";
    await Promise.all([
     r2().send(new PutObjectCommand({Bucket:r2Bucket(),Key:objectKey,Body:main,ContentType:"image/webp",CacheControl:"public, max-age=31536000, immutable"})),
     r2().send(new PutObjectCommand({Bucket:r2Bucket(),Key:objectKey+".thumb.webp",Body:thumb,ContentType:"image/webp",CacheControl:"public, max-age=31536000, immutable"}))
    ]);
    await sql`UPDATE public.seller_media SET object_key=${objectKey},mime_type='image/webp' WHERE id=${id}`;
    mime="image/webp";
   }
  }
  const cache=rows[0].is_public?publicCache:"private, no-store";
  if(objectKey){
   const thumb=req.nextUrl.searchParams.get("variant")==="thumb";
   const key=thumb?objectKey+".thumb.webp":objectKey;
   let result;
   try{result=await mediaClient(objectKey).send(new GetObjectCommand({Bucket:mediaBucket(objectKey),Key:key,Range:req.headers.get("range")||undefined}))}
   catch(e){if(!thumb)throw e;result=await mediaClient(objectKey).send(new GetObjectCommand({Bucket:mediaBucket(objectKey),Key:objectKey,Range:req.headers.get("range")||undefined}))}
   const headers=new Headers({"Content-Type":String(result.ContentType||mime),"Cache-Control":cache,"Accept-Ranges":"bytes"});
   if(result.ContentLength!==undefined)headers.set("Content-Length",String(result.ContentLength));
   if(result.ContentRange)headers.set("Content-Range",result.ContentRange);
   if(result.ETag)headers.set("ETag",result.ETag);
   return new NextResponse(result.Body?.transformToWebStream()||null,{status:result.ContentRange?206:200,headers});
  }
  const range=req.headers.get("range");const meta=await sql`SELECT octet_length(data)::int AS total FROM public.seller_media WHERE id=${id} LIMIT 1`;const total=Number(meta[0]?.total||0);
  if(range){const m=/^bytes=(\d*)-(\d*)$/.exec(range);if(!m)return new NextResponse(null,{status:416,headers:{"Content-Range":`bytes */${total}`}});let first=m[1]?Number(m[1]):Math.max(0,total-Number(m[2]||0));let last=m[2]?Number(m[2]):total-1;if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first<0||last<first||first>=total)return new NextResponse(null,{status:416,headers:{"Content-Range":`bytes */${total}`}});last=Math.min(last,total-1);const length=last-first+1;const chunk=await sql`SELECT substring(data from ${first+1} for ${length}) AS data FROM public.seller_media WHERE id=${id} LIMIT 1`;const body=Buffer.from(chunk[0]?.data as Uint8Array||new Uint8Array());return new NextResponse(body,{status:206,headers:{"Content-Type":mime,"Content-Length":String(body.length),"Content-Range":`bytes ${first}-${last}/${total}`,"Accept-Ranges":"bytes","Cache-Control":cache}})}
  const data=await sql`SELECT data FROM public.seller_media WHERE id=${id} LIMIT 1`;const body=Buffer.from(data[0]?.data as Uint8Array||new Uint8Array());
  return new NextResponse(body,{headers:{"Content-Type":mime,"Content-Length":String(body.length),"Accept-Ranges":"bytes","Cache-Control":cache}});
 }catch(e){console.error("seller-media GET",e);return NextResponse.json({error:"READ_FAILED"},{status:500})}
}
export async function DELETE(req:NextRequest){
 try{const uid=await userId();if(!uid)return NextResponse.json({error:"UNAUTHENTICATED"},{status:401});const id=req.nextUrl.searchParams.get("id");if(!id)return NextResponse.json({error:"MISSING_ID"},{status:400});const sql=db();const rows=await sql`SELECT object_key FROM public.seller_media WHERE id=${id} AND user_id=${uid} LIMIT 1`;if(rows[0]?.object_key){const key=String(rows[0].object_key);await Promise.all([mediaClient(key).send(new DeleteObjectCommand({Bucket:mediaBucket(key),Key:key})),mediaClient(key).send(new DeleteObjectCommand({Bucket:mediaBucket(key),Key:key+".thumb.webp"}))])}await sql`DELETE FROM public.seller_media WHERE id=${id} AND user_id=${uid}`;return NextResponse.json({ok:true})}
 catch(e){console.error("seller-media DELETE",e);return NextResponse.json({error:"DELETE_FAILED"},{status:500})}
}