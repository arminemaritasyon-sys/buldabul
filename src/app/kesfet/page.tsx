"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, MessageCircle, Volume2, VolumeX, ShoppingBag, Plus, Play } from "lucide-react";
import { products, sellers } from "@/data/mock";
import { money } from "@/lib/utils";

const clips = [
  { seller: 0, product: 0, video: "https://videos.pexels.com/video-files/3195394/3195394-hd_1080_1920_25fps.mp4", poster: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85", caption: "Günlük kombinimin favorisi. Sizce nasıl olmuş?" },
  { seller: 2, product: 3, video: "https://videos.pexels.com/video-files/3738084/3738084-hd_1080_1920_25fps.mp4", poster: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85", caption: "Bakım rutinime eklediğim yeni favorim." },
  { seller: 4, product: 6, video: "https://videos.pexels.com/video-files/6208147/6208147-hd_1080_1920_25fps.mp4", poster: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85", caption: "Evin havasını tek dokunuşla değiştiren parçalar." }
];

export default function KesfetPage() {
  const [muted, setMuted] = useState(true);
  const [liked, setLiked] = useState<string[]>([]);
  return <main className="min-h-0 bg-[#111] text-white md:bg-[#F5F5F5] md:py-6 md:text-[#222]">
    <div className="mx-auto flex max-w-[1120px] items-center justify-between px-4 py-3 md:mb-4 md:rounded-xl md:bg-white md:px-6">
      <div><h1 className="text-lg font-bold tracking-tight">Keşfet</h1><p className="text-xs text-white/60 md:text-[#888]">Fenomenlerin videoları ve ürün önerileri</p></div>
      <Link href="/satis-yap" className="inline-flex items-center gap-2 rounded-full bg-[#F27A1A] px-3.5 py-2 text-xs font-bold text-white"><Plus size={15}/> Video paylaş</Link>
    </div>
    <div className="mx-auto flex max-w-[1120px] gap-5 md:justify-center">
      <div className="h-[calc(100svh-168px-env(safe-area-inset-bottom))] min-h-[420px] w-full snap-y snap-mandatory overflow-y-auto overscroll-contain md:h-[min(780px,calc(100svh-190px))] md:w-[420px] md:rounded-2xl md:shadow-xl">
        {clips.map((clip, index) => {
          const seller = sellers[clip.seller];
          const product = products[clip.product];
          const isLiked = liked.includes(String(index));
          return <article key={index} className="relative h-full min-h-full snap-start snap-always overflow-hidden bg-[#222]">
            <video className="absolute inset-0 h-full w-full object-cover" src={clip.video} poster={clip.poster} autoPlay muted={muted} loop playsInline controls={false} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/15"/>
            <div className="absolute right-3 top-4 z-10 flex flex-col items-center gap-5">
              <button onClick={() => setLiked((old) => isLiked ? old.filter((x) => x !== String(index)) : [...old, String(index)])} aria-label="Beğen" className="flex flex-col items-center gap-1"><Heart size={27} className={isLiked ? "fill-[#F27A1A] text-[#F27A1A]" : "text-white"} /><span className="text-[10px]">Beğen</span></button>
              <button aria-label="Yorumlar" className="flex flex-col items-center gap-1"><MessageCircle size={26}/><span className="text-[10px]">Yorum</span></button>
              <button onClick={() => setMuted((v) => !v)} aria-label={muted ? "Sesi aç" : "Sesi kapat"} className="mt-1 rounded-full bg-black/30 p-2">{muted ? <VolumeX size={20}/> : <Volume2 size={20}/>}</button>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-4 pb-5 text-white">
              <Link href={"/magaza/" + seller.handle} className="mb-2 flex items-center gap-2.5">
                <Image src={seller.avatar} alt={seller.name} width={38} height={38} className="h-9 w-9 rounded-full border border-white/70 object-cover"/>
                <span className="text-sm font-bold">{seller.name}</span><span className="rounded-full bg-white/20 px-2 py-1 text-[9px]">Mağaza</span>
              </Link>
              <p className="mb-3 max-w-[85%] text-[13px] leading-5">{clip.caption}</p>
              <Link href={"/urun/" + product.slug} className="flex items-center gap-3 rounded-xl bg-white p-2.5 text-[#222]">
                <Image src={product.image} alt={product.title} width={48} height={48} className="h-12 w-12 rounded-lg bg-[#F4F4F4] object-contain"/>
                <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-semibold">{product.title}</span><b className="mt-1 block text-sm">{money(product.price)}</b></span>
                <span className="flex items-center gap-1 rounded-lg bg-[#F27A1A] px-3 py-2 text-[11px] font-bold text-white"><ShoppingBag size={14}/> Ürünü gör</span>
              </Link>
            </div>
          </article>;
        })}
      </div>
      <aside className="hidden w-[280px] self-start rounded-2xl bg-white p-5 md:block">
        <p className="text-sm font-bold">İçeriğini paylaş</p><p className="mt-2 text-xs leading-5 text-[#777]">Ürününü kısa bir videoyla tanıt, takipçilerini mağazana ve ürününe yönlendir.</p>
        <Link href="/satis-yap" className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-[#F27A1A] px-4 py-3 text-sm font-bold text-white"><Plus size={16}/> Video paylaş</Link>
      </aside>
    </div>
  </main>;
}
