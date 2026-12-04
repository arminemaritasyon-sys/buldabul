import Link from "next/link";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Keşfet | Buldabul", description: "İçerik üreticilerinin gerçek ürün videolarını keşfet." };

export default async function KesfetPage() {
  let videos: any[] = [];
  let unavailable = false;
  try {
    videos = await sql`
      SELECT v.id::text AS id, v.video_url AS "videoUrl", v.poster_url AS "posterUrl",
        v.caption, v.view_count AS "viewCount", v.like_count AS "likeCount",
        s.name AS "storeName", s.handle AS "storeHandle",
        p.title AS "productTitle", p.slug AS "productSlug"
      FROM public.creator_videos v
      LEFT JOIN public.creator_stores s ON s.id = v.store_id AND s.status = 'active'
      LEFT JOIN public.products p ON p.id = v.product_id AND p.status = 'active'
      WHERE v.status = 'published'
      ORDER BY v.published_at DESC NULLS LAST, v.created_at DESC
      LIMIT 30
    `;
  } catch (error) {
    console.error("[discover] live feed unavailable", error);
    unavailable = true;
  }

  return <main className="mx-auto min-h-[65vh] max-w-[1180px] px-3 pb-10 pt-5 sm:px-5 sm:pt-8">
    <div className="mb-5">
      <p className="text-[11px] font-bold tracking-[.12em] text-[#E8751C]">BULDABUL</p>
      <h1 className="mt-1 text-[25px] font-extrabold tracking-[-.6px] text-[#292929]">Keşfet</h1>
    </div>
    {unavailable ? <section className="rounded-xl border border-[#EAEAEA] bg-white px-5 py-16 text-center">
      <h2 className="text-lg font-bold text-[#292929]">Videolar şu anda yüklenemiyor</h2>
      <p className="mt-2 text-sm text-[#777]">Lütfen biraz sonra tekrar dene.</p>
    </section> : videos.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {videos.map((video) => <article key={video.id} className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        <video className="aspect-[9/14] w-full bg-black object-cover" controls playsInline preload="metadata" poster={video.posterUrl ?? undefined}>
          <source src={video.videoUrl}/>
        </video>
        <div className="space-y-2 p-3">
          {video.storeHandle && <Link href={"/magaza/"+video.storeHandle} className="text-xs font-bold text-[#333]">{video.storeName}</Link>}
          {video.caption && <p className="text-sm leading-5 text-[#555]">{video.caption}</p>}
          {video.productSlug && <Link href={"/urun/"+video.productSlug} className="inline-flex text-xs font-bold text-[#E8751C]">{video.productTitle} ürününü incele</Link>}
        </div>
      </article>)}
    </div> : <section className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[#DCDCDC] bg-white px-5 text-center">
      <h2 className="text-lg font-bold text-[#292929]">Henüz yayınlanmış video yok</h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-[#777]">İçerik üreticileri videolarını yayınladığında gerçek paylaşımlar burada görünecek. Demo video göstermiyoruz.</p>
    </section>}
  </main>;
}
