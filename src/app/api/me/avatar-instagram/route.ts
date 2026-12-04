import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

const APP_ID = "936619743392459";
const USER_AGENT = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Mobile Safari/537.36";
const allowedHost = (host:string) => ["cdninstagram.com","fbcdn.net"].some(suffix => host === suffix || host.endsWith("."+suffix));

function usernameFromUrl(value:string):string|null {
  try {
    const url=new URL(value);
    if(url.protocol!=="https:" || !["instagram.com","www.instagram.com","m.instagram.com"].includes(url.hostname)) return null;
    const name=url.pathname.split("/").filter(Boolean)[0]?.toLowerCase() || "";
    return /^(?!\.)(?!.*\.\.)(?!.*\.$)[a-z0-9._]{1,30}$/.test(name) ? name : null;
  } catch { return null; }
}

function detectType(bytes:Buffer):string|null {
  if(bytes.subarray(0,3).equals(Buffer.from([0xff,0xd8,0xff]))) return "image/jpeg";
  if(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return "image/png";
  if(bytes.subarray(0,4).toString()==="RIFF" && bytes.subarray(8,12).toString()==="WEBP") return "image/webp";
  return null;
}

export async function POST() {
  const {data}=await auth.getSession();
  const user=data?.user;
  if(!user) return NextResponse.json({error:"Instagram fotoğrafını almak için giriş yapmalısın."},{status:401});
  const rows=await sql`SELECT instagram_url AS "instagramUrl" FROM public.profiles WHERE id=${user.id} LIMIT 1`;
  const username=usernameFromUrl(rows[0]?.instagramUrl || "");
  if(!username) return NextResponse.json({error:"Geçerli bir Instagram profil bağlantısı kaydetmelisin."},{status:400});

  try {
    const metadataResponse=await fetch("https://www.instagram.com/api/v1/users/web_profile_info/?username="+encodeURIComponent(username),{
      headers:{"X-IG-App-ID":APP_ID,"User-Agent":USER_AGENT,"Accept":"application/json","Referer":"https://www.instagram.com/"},
      cache:"no-store",signal:AbortSignal.timeout(12000)
    });
    if(metadataResponse.status===404) return NextResponse.json({error:"Instagram hesabı bulunamadı."},{status:404});
    if(metadataResponse.status===429) return NextResponse.json({error:"Instagram geçici istek sınırına ulaştı. Birkaç dakika sonra tekrar dene."},{status:429});
    if(!metadataResponse.ok) throw new Error("Instagram metadata HTTP "+metadataResponse.status);
    const payload=await metadataResponse.json();
    const profile=payload?.data?.user;
    if(!profile || profile.is_private) return NextResponse.json({error:"Bu profil gizli veya Instagram fotoğrafını paylaşmıyor."},{status:422});
    const raw=profile.profile_pic_url_hd || profile.profile_pic_url;
    if(typeof raw!=="string") throw new Error("Instagram did not return a profile picture");
    const imageUrl=new URL(raw);
    if(imageUrl.protocol!=="https:" || !allowedHost(imageUrl.hostname)) throw new Error("Untrusted Instagram image host");

    const photo=await fetch(imageUrl.toString(),{headers:{"User-Agent":USER_AGENT},cache:"no-store",signal:AbortSignal.timeout(12000)});
    if(!photo.ok) throw new Error("Instagram CDN HTTP "+photo.status);
    const type=(photo.headers.get("content-type")||"").split(";")[0].toLowerCase();
    if(!["image/jpeg","image/png","image/webp"].includes(type)) throw new Error("Unsupported image type");
    const bytes=Buffer.from(await photo.arrayBuffer());
    if(bytes.length>5*1024*1024) throw new Error("Instagram image too large");
    const detected=detectType(bytes);
    if(!detected || detected!==type) throw new Error("Image content type mismatch");
    return NextResponse.json({imageDataUrl:"data:"+detected+";base64,"+bytes.toString("base64"),username});
  } catch(error) {
    console.error("[profile] Instagram profile image import failed",error);
    return NextResponse.json({error:"Instagram şu anda profil fotoğrafını vermiyor. Hesabın herkese açık olduğundan emin ol ve biraz sonra yeniden dene."},{status:502});
  }
}
