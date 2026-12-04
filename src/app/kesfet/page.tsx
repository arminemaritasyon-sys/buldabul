import {sql} from "@/lib/db";
import DiscoverFeed from "./Feed";
export const dynamic="force-dynamic";
export const metadata={title:"Keşfet | Buldabul",description:"Satıcıların ürün videolarını keşfet."};
export default async function KesfetPage(){
 let videos:any[]=[];
 try{videos=await sql\`SELECT v.id::text AS id,v.video_url AS "videoUrl",v.poster_url AS "posterUrl",v.caption,COALESCE(v.view_count,0)::int AS "viewCount",COALESCE(v.like_count,0)::int AS "likeCount",COALESCE(v.comment_count,0)::int AS "commentCount",s.name AS "storeName",s.handle AS "storeHandle",s.avatar_url AS "avatarUrl",p.id::text AS "productId",p.title AS "productTitle",p.slug AS "productSlug",p.price::float8 AS price,p.compare_at_price::float8 AS "compareAtPrice",p.average_rating::float8 AS rating,p.review_count AS "reviewCount",pm.url AS "productImage",pv.id::text AS "variantId",pv.stock_quantity AS stock FROM public.creator_videos v JOIN public.creator_stores s ON s.id=v.store_id AND s.status='active' LEFT JOIN public.products p ON p.id=v.product_id AND p.status='active' LEFT JOIN LATERAL(SELECT url FROM public.product_media WHERE product_id=p.id AND media_type='image' ORDER BY sort_order LIMIT 1) pm ON true LEFT JOIN LATERAL(SELECT id,stock_quantity FROM public.product_variants WHERE product_id=p.id AND is_active=true ORDER BY created_at LIMIT 1) pv ON true WHERE v.status='published' ORDER BY v.published_at DESC NULLS LAST,v.created_at DESC LIMIT 30\`;}catch(e){console.error("[discover] feed query failed",e);}
 return <DiscoverFeed videos={videos}/>;
}