"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Heart, MessageCircle, Volume2, VolumeX, Bookmark, Send, Music2, ShoppingBag } from "lucide-react";
import { products, sellers } from "@/data/mock";
import { money } from "@/lib/utils";

const clips = [
  { seller: 0, product: 0, video: "https://videos.pexels.com/video-files/3195394/3195394-hd_1080_1920_25fps.mp4", poster: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85", caption: "Günlük kombinimin favorisi. Sizce nasıl olmuş?", audio: "Orijinal ses · Derya" },
  { seller: 2, product: 3, video: "https://videos.pexels.com/video-files/3738084/3738084-hd_1080_1920_25fps.mp4", poster: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85", caption: "Bakım rutinime eklediğim yeni favorim.", audio: "Orijinal ses · Selin" },
  { seller: 4, product: 6, video: "https://videos.pexels.com/video-files/6208147/6208147-hd_1080_1920_25fps.mp4", poster: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85", caption: "Evin havasını tek dokunuşla değiştiren parçalar.", audio: "Orijinal ses · Burak" }
];

export default function KesfetPage() {
  const feedRef = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(true);
  const [liked, setLiked] = useState<number[]>([]);
  const [saved, setSaved] = useState<number[]>([]);
  const [following, setFollowing] = useState<number[]>([]);
  const [feed, setFeed] = useState<"for-you" | "following">("for-you");

  useEffect(() => {
    const root = feedRef.current;
    if (!root) return;
    const videos = Array.from(root.querySelectorAll("video"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.72) {
          videos.forEach((item) => { if (item !== video) item.pause(); });
          void video.play().catch(() => {});
        } else video.pause();
      });
    }, { root, threshold: [0, 0.72, 1] });
    videos.forEach((video) => observer.observe(video));
    return () => observer.disconnect();
  }, []);

  return <main className="relative h-[calc(100svh-58px-env(safe-area-inset-bottom))] min-h-[420px] overflow-hidden bg-black text-white md:mx-auto md:my-5 md:h-[min(820px,calc(100svh-40px))] md:max-w-[460px] md:rounded-[22px] md:shadow-2xl">
    <div ref={feedRef} className="h-full snap-y snap-mandatory overflow-y-auto overscroll-y-contain scrollbar-hide">
      {clips.map((clip, index) => {
        const seller = sellers[clip.seller];
        const product = products[clip.product];
        const isLiked = liked.includes(index);
        const isSaved = saved.includes(index);
        const isFollowing = following.includes(clip.seller);
        return <article key={index} className="relative h-full min-h-full snap-start snap-always overflow-hidden bg-[#171717]">
          <video className="absolute inset-0 h-full w-full object-cover" src={clip.video} poster={clip.poster} autoPlay muted={muted} loop playsInline preload={index === 0 ? "auto" : "metadata"}/>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/65"/>
          <div className="absolute inset-x-0 top-0 z-20 flex h-[62px] items-center justify-center gap-6 bg-gradient-to-b from-black/25 to-transparent">
            <button onClick={() => setFeed("following")} className={"relative py-2 text-[14px] " + (feed === "following" ? "font-semibold text-white" : "font-medium text-white/65")}>Takip</button>
            <button onClick={() => setFeed("for-you")} className={"relative py-2 text-[14px] " + (feed === "for-you" ? "font-semibold text-white" : "font-medium text-white/65")}>Sana özel</button>
            <i className={"absolute bottom-[10px] h-[2px] w-8 rounded-full bg-white transition-transform " + (feed === "for-you" ? "translate-x-[42px]" : "-translate-x-[42px]")}/>
          </div>

          <div className="absolute right-3 bottom-[122px] z-20 flex flex-col items-center gap-[18px]">
            <div className="relative mb-1">
              <Link href={"/magaza/" + seller.handle} aria-label={seller.name}>
                <Image src={seller.avatar} alt={seller.name} width={46} height={46} className="h-[46px] w-[46px] rounded-full border-2 border-white object-cover"/>
              </Link>
              <button onClick={() => setFollowing((old) => isFollowing ? old.filter((x) => x !== clip.seller) : [...old, clip.seller])} aria-label={isFollowing ? "Takibi bırak" : "Takip et"} className="absolute -bottom-2 left-1/2 flex h-[19px] w-[19px] -translate-x-1/2 items-center justify-center rounded-full bg-[#F27A1A] text-[13px] font-bold text-white">{isFollowing ? "✓" : "+"}</button>
            </div>
            <button onClick={() => setLiked((old) => isLiked ? old.filter((x) => x !== index) : [...old, index])} aria-label="Beğen" className="flex flex-col items-center gap-1"><Heart size={29} strokeWidth={2.1} className={isLiked ? "fill-[#F27A1A] text-[#F27A1A]" : "text-white drop-shadow"}/><span className="text-[10px] font-semibold">{isLiked ? "1" : "Beğen"}</span></button>
            <button aria-label="Yorumlar" className="flex flex-col items-center gap-1"><MessageCircle size={28} strokeWidth={2.1}/><span className="text-[10px] font-semibold">Yorum</span></button>
            <button onClick={() => setSaved((old) => isSaved ? old.filter((x) => x !== index) : [...old, index])} aria-label="Kaydet" className="flex flex-col items-center gap-1"><Bookmark size={25} className={isSaved ? "fill-white" : ""}/><span className="text-[10px] font-semibold">Kaydet</span></button>
            <button aria-label="Paylaş" className="flex flex-col items-center gap-1"><Send size={24}/><span className="text-[10px] font-semibold">Paylaş</span></button>
            <button onClick={() => setMuted((v) => !v)} aria-label={muted ? "Sesi aç" : "Sesi kapat"} className="mt-1 rounded-full bg-black/30 p-2">{muted ? <VolumeX size={19}/> : <Volume2 size={19}/>}</button>
          </div>

          <div className="absolute bottom-0 left-0 right-[68px] z-10 px-4 pb-4 pt-8">
            <div className="mb-2 flex items-center gap-2">
              <Link href={"/magaza/" + seller.handle} className="text-[14px] font-bold drop-shadow">{seller.name}</Link>
              <button onClick={() => setFollowing((old) => isFollowing ? old.filter((x) => x !== clip.seller) : [...old, clip.seller])} className="rounded-md border border-white/70 px-2 py-1 text-[10px] font-semibold">{isFollowing ? "Takiptesin" : "Takip et"}</button>
            </div>
            <p className="mb-3 line-clamp-2 text-[13px] leading-[19px] drop-shadow">{clip.caption}</p>
            <div className="mb-3 flex min-w-0 items-center gap-1.5 text-[10px] text-white/85"><Music2 size={12}/><span className="truncate">{clip.audio}</span></div>
            <Link href={"/urun/" + product.slug} className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/30 bg-black/35 py-1.5 pl-1.5 pr-3 backdrop-blur-md">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white"><Image src={product.image} alt={product.title} width={32} height={32} className="h-8 w-8 object-contain"/></span>
              <span className="min-w-0"><span className="block max-w-[180px] truncate text-[10px] font-medium text-white/90">{product.title}</span><span className="block text-[11px] font-bold">{money(product.price)}</span></span>
              <ShoppingBag size={15} className="ml-1 shrink-0"/>
            </Link>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/20"><div className="h-full w-1/3 bg-white/80"/></div>
        </article>;
      })}
    </div>
  </main>;
}
