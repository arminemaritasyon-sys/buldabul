import {NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {sql} from "@/lib/db";
export const dynamic="force-dynamic";
export async function GET(){
 const {data}=await auth.getSession();const user=data?.user;if(!user)return NextResponse.json({error:"Giriş yapmalısın."},{status:401});
 const stores=await sql`SELECT id FROM public.creator_stores WHERE owner_id=${user.id} AND status='active' LIMIT 1`;
 if(!stores.length)return NextResponse.json({error:"Video yönetimi yalnızca aktif satıcı mağazalarında kullanılabilir."},{status:403});
 const videos=await sql`SELECT id::text AS id,video_url AS "videoUrl",caption,status,view_count AS "viewCount",like_count AS "likeCount",published_at AS "publishedAt" FROM public.creator_videos WHERE creator_id=${user.id} ORDER BY created_at DESC LIMIT 50`;
 return NextResponse.json({videos});
}

export async function POST(request:Request){
 const {data}=await auth.getSession();const user=data?.user;if(!user)return NextResponse.json({error:"Giriş yapmalısın."},{status:401});
 let body:any;try{body=await request.json();}catch{return NextResponse.json({error:"Video bilgileri okunamadı."},{status:400});}
 const seller=await sql`SELECT id FROM public.creator_stores WHERE owner_id=${user.id} AND status='active' LIMIT 1`;
 if(!seller.length)return NextResponse.json({error:"Yalnızca onaylı satıcı hesapları video paylaşabilir."},{status:403});
 const key=String(body.key||"");const caption=typeof body.caption==="string"?body.caption.trim().slice(0,500):"";
 const productId=typeof body.productId==="string"&&/^[0-9a-f-]{36}$/i.test(body.productId)?body.productId:null;
 if(!key.startsWith("videos/"+user.id+"/")||key.includes(".."))return NextResponse.json({error:"Video dosyası doğrulanamadı."},{status:400});
 if(productId){const owned=await sql`SELECT id FROM public.products WHERE id=${productId}::uuid AND store_id=${seller[0].id}::uuid AND status='active' LIMIT 1`;if(!owned.length)return NextResponse.json({error:"Seçilen ürün mağazana ait değil veya yayında değil."},{status:400});}
 const endpoint=process.env.AWS_ENDPOINT_URL_S3;
 if(!endpoint)return NextResponse.json({error:"Video depolama ayarı bulunamadı."},{status:503});
 const videoUrl=endpoint.replace(/\/$/,"")+"/buldabul-media/"+key.split("/").map(encodeURIComponent).join("/");
 try{
  const stores=await sql`SELECT id FROM public.creator_stores WHERE owner_id=${user.id} AND status='active' LIMIT 1`;
  const rows=await sql`
   INSERT INTO public.creator_videos(creator_id,store_id,product_id,video_url,caption,status,published_at)
   VALUES(${user.id},${stores[0]?.id||null},${productId},${videoUrl},${caption||null},'published',now())
   RETURNING id::text AS id,video_url AS "videoUrl",caption,view_count AS "viewCount",like_count AS "likeCount"
  `;
  return NextResponse.json({video:rows[0],message:"Videon keşfette yayınlandı."},{status:201});
 }catch(error){console.error("[creator-video] publish failed",error);return NextResponse.json({error:"Video yayınlanamadı. Tekrar dene."},{status:500});}
}
