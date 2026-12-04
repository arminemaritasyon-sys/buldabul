import {NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {createMediaUpload} from "@/lib/storage";
export const dynamic="force-dynamic";
export async function POST(request:Request){
 const {data}=await auth.getSession();const user=data?.user;if(!user)return NextResponse.json({error:"Giriş yapmalısın."},{status:401});
 try{
  const body=await request.json();const type=String(body.type||"");const contentType=String(body.contentType||"");const size=Number(body.size||0);
  const video=type==="video";
  if(video){const seller=await (await import("@/lib/db")).sql`SELECT id FROM public.creator_stores WHERE owner_id=${user.id} AND status='active' LIMIT 1`;if(!seller.length)return NextResponse.json({error:"Video yükleme yalnızca onaylı satıcı hesaplarında açıktır."},{status:403});}
  const allowed=video?["video/mp4","video/webm","video/quicktime"]:["image/jpeg","image/png","image/webp"];
  const max=video?200*1024*1024:12*1024*1024;
  if(!allowed.includes(contentType)||!Number.isFinite(size)||size<=0||size>max)return NextResponse.json({error:video?"MP4, MOV veya WEBM video seç. En fazla 200 MB olabilir.":"JPG, PNG veya WEBP görsel seç. En fazla 12 MB olabilir."},{status:400});
  const ext=contentType==="video/quicktime"?"mov":contentType.split("/")[1].replace("jpeg","jpg");
  const key=(video?"videos/":"products/")+user.id+"/"+crypto.randomUUID()+"."+ext;
  const result=await createMediaUpload(key,contentType);
  return NextResponse.json({...result,key},{status:201});
 }catch(error){console.error("[media-upload] presign failed",error);return NextResponse.json({error:"Dosya yükleme bağlantısı hazırlanamadı. Tekrar dene."},{status:500});}
}
