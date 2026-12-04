"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Heart, MessageCircle, Volume2, VolumeX, ShoppingBag, Send, Bookmark } from "lucide-react";
import { products, sellers } from "@/data/mock";
import { money } from "@/lib/utils";

const clips = [
  { seller: 0, product: 0, video: "https://videos.pexels.com/video-files/3195394/3195394-hd_1080_1920_25fps.mp4", poster: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85", caption: "Günlük kombinimin favorisi. Sizce nasıl olmuş?" },
  { seller: 2, product: 3, video: "https://videos.pexels.com/video-files/3738084/3738084-hd_1080_1920_25fps.mp4", poster: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85", caption: "Bakım rutinime eklediğim yeni favorim." },
  { seller: 4, product: 6, video: "https://videos.pexels.com/video-files/6208147/6208147-hd_1080_1920_25fps.mp4", poster: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85", caption: "Evin havasını tek dokunuşla değiştiren parçalar." }
];

export default function KesfetPage() {
  const feedRef = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(true);
  const [liked, setLiked] = useState<string[]>([]);
  const [following, setFollowing] = useState<number[]>([]);

  useEffect(() => {
    const root = feedRef.current;
    if (!root) return;
    const videos = Array.from(root.querySelectorAll("video"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.7) {
          videos.forEach((item) => { if (item !== video) item.pause(); });
          void video.play().catch(() => {});
        } else video.pause();
      });
    }, { root, threshold: [0, 0.7, 1] });
    videos.forEach((video) => observer.observe(video));
    return () => observer.disconnect();
  }, []);

  return <main className="h-[calc(100svh-58px-env(safe-area-inset-bottom))] min-h-[420px] overflow-hidden bg-black text-white md:mx-auto md:my-5 md:h-[min(820px,calc(100svh-40px))] md:max-w-[460px] md:rounded-2xl md:shadow-2xl">
    <div ref={feedRef} className="relative h-full snap-y snap-mandatory overflow-y-auto overscroll-y-contain scrollbar-hide">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex h-14 items-center justify-center gap-7 bg-gradient-to-b from-black/35 to-transparent text-[14px]">
        <span className="text-white/70">Takip</span><span className="relative font-bold text-white">Senin için<i className="absolute -bottom-2 left-1/2 h-[2px] w-6 -translate-x-1/2 rounded-full bg-white"/></span>
      </div>
      {clips.map((clip, index) => {
        const seller = sellers[clip.seller];
        const product = products[clip.product];
        const isLiked = liked.includes(String(index));
        const isFollowing = following.includes(clip.seller);
        return <article key={index} className="relative h-full min-h-full snap-start snap-always overflow-hidden bg-[#171717]">
          <video className="absolute inset-0 h-full w-full object-cover" src={clip.video} poster={clip.poster} autoPlay muted={muted} loop playsInline preload={index === 0 ? "auto" : "metadata"}/>
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20"/>
          <div className="absolute right-3 bottom-[154px] z-20 flex flex-col items-center gap-5">
            <div className="relative mb-1"><Link href={"/magaza/" + seller.handle} aria-label={seller.name}><Image src={seller.avatar} alt={seller.name} width={46} height={46} className="h-11 w-11 rounded-full border-2 border-white object-cover"/></Link><button onClick={() => setFollowing((old) => isFollowing ? old.filter((x) => x !== clip.seller) : [...old, clip.seller])} aria-label={isFollowing ? "Takibi bırak" : "Takip et"} className="absolute -bottom-2 left-1/2 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full bg-[#F27A1A] text-[14px] font-bold text-white">{isFollowing ? "✓" : "+"}</button></div>
            <button onClick={() => setLiked((old) => isLiked ? old.filter((x) => x !== String(index)) : [...old, String(index)])} aria-label="Beğen" className="flex flex-col items-center gap-1"><Heart size={29} strokeWidth={2.2} className={isLiked ? "fill-[#F27A1A] text-[#F27A1A]" : "text-white drop-shadow"}/><span className="text-[11px] font-semibold">{isLiked ? "Beğendin" : "Beğen"}</span></button>
            <button aria-label="Yorumlar" className="flex flex-col items-center gap-1"><MessageCircle size={28} strokeWidth={2.1}/><span className="text-[11px] font-semibold">Yorum</span></button>
            <button aria-label="Kaydet" className="flex flex-col items-center gap-1"><Bookmark size={25}/><span className="text-[11px] font-semibold">Kaydet</span></button>
            <button aria-label="Paylaş" className="flex flex-col items-center gap-1"><Send size={24}/><span className="text-[11px] font-semibold">Paylaş</span></button>
            <button onClick={() => setMuted((v) => !v)} aria-label={muted ? "Sesi aç" : "Sesi kapat"} className="rounded-full bg-black/35 p-2">{muted ? <VolumeX size={20}/> : <Volume2 size={20}/>}</button>
          </div>
          <div className="absolute inset-x-0 bottom-0 z-10 p-4 pb-4 pr-[76px] text-white">
            <div className="mb-2 flex items-center gap-2"><Link href={"/magaza/" + seller.handle} className="text-[14px] font-bold drop-shadow">{seller.name}</Link><button onClick={() => setFollowing((old) => isFollowing ? old.filter((x) => x !== clip.seller) : [...old, clip.seller])} className="rounded-md border border-white/70 px-2 py-1 text-[10px] font-semibold">{isFollowing ? "Takiptesin" : "Takip et"}</button></div>
            <p className="mb-3 text-[13px] leading-[19px] drop-shadow">{clip.caption}</p>
            <Link href={"/urun/" + product.slug} className="flex items-center gap-2.5 rounded-xl bg-white p-2 text-[#222] shadow-lg">
              <Image src={product.image} alt={product.title} width={46} height={46} className="h-[46px] w-[46px] rounded-lg bg-[#F4F4F4] object-contain"/>
              <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-semibold">{product.title}</span><b className="mt-1 block text-[13px]">{money(product.price)}</b></span>
              <span className="shrink-0 rounded-lg bg-[#F27A1A] px-3 py-2.5 text-[11px] font-bold text-white"><ShoppingBag size={14} className="mr-1 inline"/> Ürünü gör</span>
            </Link>
          </div>
        </article>;
      })}
    </div>
  </main>;
}
