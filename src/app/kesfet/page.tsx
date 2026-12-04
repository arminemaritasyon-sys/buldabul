"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BadgeCheck, Bookmark, Check, Heart, MessageCircle, Music2, Pause, Play, Search, Send, Volume2, VolumeX, X, WifiOff, RefreshCw } from "lucide-react";
import { products, sellers } from "@/data/mock";
import { money } from "@/lib/utils";
import { useCart } from "@/store/cart";

const clips = [
  { id: "look-1", seller: 0, product: 0, video: "https://videos.pexels.com/video-files/3195394/3195394-hd_1080_1920_25fps.mp4", poster: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85", caption: "Günlük kombinimin favorisi. Sizce nasıl olmuş?", likes: 1200, comments: 34, audio: "Orijinal ses · Derya" },
  { id: "look-2", seller: 2, product: 3, video: "https://videos.pexels.com/video-files/3738084/3738084-hd_1080_1920_25fps.mp4", poster: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85", caption: "Bakım rutinime eklediğim yeni favorim.", likes: 3400000, comments: 128, audio: "Orijinal ses · Selin" },
  { id: "look-3", seller: 4, product: 6, video: "https://videos.pexels.com/video-files/6208147/6208147-hd_1080_1920_25fps.mp4", poster: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85", caption: "Evin havasını tek dokunuşla değiştiren parçalar.", likes: 8600, comments: 92, audio: "Orijinal ses · Burak" }
];

const compact = (n:number) => n >= 1_000_000 ? (n/1_000_000).toFixed(1).replace(".",",")+" Mn" : n >= 1_000 ? (n/1_000).toFixed(1).replace(".",",")+" B" : String(n);

type Sheet = "product" | "comments" | "share" | "login" | "search" | null;

export default function KesfetPage() {
  const feedRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());
  const [muted, setMuted] = useState(true);
  const [feed, setFeed] = useState<"following"|"for-you">("for-you");
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [liked, setLiked] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [following, setFollowing] = useState<number[]>([]);
  const [activeId, setActiveId] = useState(clips[0].id);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [activeProduct, setActiveProduct] = useState(0);
  const [selectedSize, setSelectedSize] = useState("S");
  const [selectedColor, setSelectedColor] = useState("Siyah");
  const [added, setAdded] = useState(false);
  const [expandedCaption, setExpandedCaption] = useState(false);
  const [showCaptions, setShowCaptions] = useState(false);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<Record<string,string[]>>({});
  const [query, setQuery] = useState("");
  const [offline, setOffline] = useState(false);
  const [videoError, setVideoError] = useState<string[]>([]);
  const [loading, setLoading] = useState<string[]>(clips.map(c=>c.id));
  const addToCart = useCart(s=>s.add);
  const activeClip = clips.find(c=>c.id===activeId) ?? clips[0];
  const followingClips = useMemo(()=>clips.filter(c=>following.includes(c.seller)),[following]);
  const visibleClips = feed==="following" ? followingClips : clips;

  useEffect(() => {
    const root=feedRef.current;
    if(!root) return;
    const connection = typeof navigator !== "undefined" ? (navigator as Navigator & { connection?: { effectiveType?: string } }).connection : undefined;\n    const slow = connection?.effectiveType === "2g" || connection?.effectiveType === "slow-2g";
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        const video=entry.target as HTMLVideoElement;
        const id=video.dataset.clipId ?? "";
        if(entry.isIntersecting && entry.intersectionRatio>=0.72){
          setActiveId(id);
          videoRefs.current.forEach((other,key)=>{if(key!==id)other.pause();});
          if(!slow && !offline) void video.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false));
          else {video.pause();setPlaying(false);}
        } else video.pause();
      });
    },{root,threshold:[0,0.72,1]});
    root.querySelectorAll("video").forEach(v=>observer.observe(v));
    return()=>observer.disconnect();
  },[offline]);

  useEffect(()=>{
    const update=()=>setOffline(!navigator.onLine);
    update(); window.addEventListener("online",update); window.addEventListener("offline",update);
    return()=>{window.removeEventListener("online",update);window.removeEventListener("offline",update);};
  },[]);

  useEffect(()=>{videoRefs.current.forEach(v=>{v.muted=muted;});},[muted]);

  const toggleVideo=(id:string)=>{
    const video=videoRefs.current.get(id); if(!video)return;
    if(video.paused){void video.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false));}
    else{video.pause();setPlaying(false);}
  };
  const openProduct=(productIndex:number)=>{setActiveProduct(productIndex);setAdded(false);setSelectedSize("S");setSelectedColor("Siyah");setSheet("product");};
  const addProduct=(productIndex:number)=>{
    const p=products[productIndex]; const variant=p.variants.find(v=>v.size===selectedSize&&v.color===selectedColor)??p.variants[0];
    addToCart({productId:p.id,variantId:variant.id,quantity:1}); setAdded(true);
    window.setTimeout(()=>setAdded(false),1400);
  };
  const share=async()=>{
    const url=typeof window!=="undefined"?window.location.origin+"/kesfet":"";
    try{if(navigator.share)await navigator.share({title:"Buldabul",text:activeClip.caption,url});else{await navigator.clipboard.writeText(url);setSheet("share");}}
    catch{}
  };

  return <main className="relative isolate h-[calc(100dvh-56px-env(safe-area-inset-bottom))] min-h-[480px] overflow-hidden bg-black text-white md:mx-auto md:my-5 md:h-[min(900px,calc(100dvh-40px))] md:max-w-[480px] md:rounded-[22px] md:shadow-2xl">
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[148px] bg-gradient-to-b from-black/45 to-transparent"/>
    <header className="absolute inset-x-0 top-0 z-40 flex h-[60px] items-center justify-between px-3 pt-[env(safe-area-inset-top)]">
      <Link href="/" aria-label="Buldabul ana sayfa" className="text-[18px] font-bold tracking-[-.8px] text-white drop-shadow">buldabul<span className="text-[#F27A1A]">.</span></Link>
      <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-5">
        <button onClick={()=>setFeed("following")} className={"relative min-h-[44px] py-[14px] text-[13px] "+(feed==="following"?"font-bold text-white after:absolute after:bottom-[8px] after:left-0 after:h-[2px] after:w-full after:bg-[#F27A1A]":"font-medium text-white/70")}>Takip</button>
        <button onClick={()=>setFeed("for-you")} className={"relative min-h-[44px] py-[14px] text-[13px] "+(feed==="for-you"?"font-bold text-white after:absolute after:bottom-[8px] after:left-0 after:h-[2px] after:w-full after:bg-[#F27A1A]":"font-medium text-white/70")}>Senin için</button>
      </div>
      <div className="flex items-center gap-1">
        <button onClick={()=>setSheet("search")} aria-label="Keşfet içinde ara" className="flex h-11 w-11 items-center justify-center rounded-full text-white drop-shadow focus-visible:outline-white"><Search size={22}/></button>
        <button onClick={()=>setMuted(v=>!v)} aria-label={muted?"Videonun sesini aç":"Videonun sesini kapat"} className="flex h-11 w-11 items-center justify-center rounded-full text-white drop-shadow focus-visible:outline-white">{muted?<VolumeX size={21}/>:<Volume2 size={21}/>}</button>

      </div>
    </header>

    <div ref={feedRef} className="h-full snap-y snap-mandatory overflow-y-auto overscroll-y-contain scrollbar-hide">
      {visibleClips.length===0 ? <div className="flex h-full min-h-full snap-start items-center justify-center px-8 text-center"><div><p className="text-lg font-bold">Henüz takip ettiğin fenomen yok</p><p className="mt-2 text-sm text-white/75">Fenomenleri takip etmeye başladığında videoları burada göreceksin.</p><div className="mt-5 flex justify-center gap-3">{[0,2,4].map(id=><button key={id} onClick={()=>setFollowing(old=>[...old,id])} className="flex flex-col items-center gap-2"><Image src={sellers[id].avatar} alt={sellers[id].name} width={52} height={52} className="h-[52px] w-[52px] rounded-full border-2 border-white object-cover"/><span className="text-[11px]">{sellers[id].name.split(" ")[0]}</span></button>)}</div></div></div> : visibleClips.map((clip,index)=>{
        const seller=sellers[clip.seller], product=products[clip.product], isLiked=liked.includes(clip.id), isSaved=saved.includes(clip.id), isFollowing=following.includes(clip.seller);
        const isActive=activeId===clip.id;
        return <article key={clip.id} className="relative h-full min-h-full snap-start snap-always overflow-hidden bg-[#171717]">
          <Image src={clip.poster} alt="" fill priority={index===0} sizes="100vw" className="absolute inset-0 z-0 object-cover"/>
          <video ref={el=>{if(el)videoRefs.current.set(clip.id,el);else videoRefs.current.delete(clip.id);}} data-clip-id={clip.id} className="absolute inset-0 z-[1] h-full w-full object-cover" src={clip.video} poster={clip.poster} muted={muted} loop playsInline preload={index===0?"auto":index===1?"metadata":"none"} onCanPlay={()=>setLoading(old=>old.filter(x=>x!==clip.id))} onWaiting={()=>setLoading(old=>old.includes(clip.id)?old:[...old,clip.id])} onTimeUpdate={e=>{if(isActive&&e.currentTarget.duration)setProgress(e.currentTarget.currentTime/e.currentTarget.duration*100);}} onError={()=>{setVideoError(old=>[...old,clip.id]);setLoading(old=>old.filter(x=>x!==clip.id));}} onClick={()=>toggleVideo(clip.id)} onDoubleClick={()=>setLiked(old=>old.includes(clip.id)?old:[...old,clip.id])}/>
          {loading.includes(clip.id)&&<div className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center bg-black/10"><div className="h-7 w-7 animate-spin rounded-full border-2 border-white/35 border-t-white"/></div>}
          <div className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-black/65 via-transparent to-black/20"/>
          {videoError.includes(clip.id)&&<div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/60 text-sm"><p>Video yüklenemedi</p><button onClick={()=>{setVideoError(old=>old.filter(x=>x!==clip.id));setLoading(old=>[...old,clip.id]);const v=videoRefs.current.get(clip.id);if(v){v.load();void v.play().catch(()=>{});}}} className="flex min-h-11 items-center gap-2 rounded-full bg-white px-4 font-semibold text-black"><RefreshCw size={15}/> Tekrar dene</button></div>}
          {isActive&&<button onClick={()=>toggleVideo(clip.id)} aria-label={playing?"Videoyu duraklat":"Videoyu oynat"} className="absolute left-1/2 top-1/2 z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/25 text-white opacity-0 transition-opacity focus:opacity-100"><span className="sr-only">{playing?"Duraklat":"Oynat"}</span>{playing?<Pause size={28}/>:<Play size={28} fill="currentColor"/>}</button>}
          {showCaptions&&<div className="pointer-events-none absolute bottom-[245px] left-10 right-10 z-20 text-center text-sm font-semibold text-white [text-shadow:0_2px_5px_#000]">Altyazı bu video için mevcut değil</div>}
          <div className="absolute right-2 z-30 flex flex-col items-center gap-2.5" style={{bottom:"160px"}}>
            <Link href={"/magaza/"+seller.handle} aria-label={seller.name+" profilini aç"} className="mb-1 flex h-12 w-12 items-center justify-center rounded-full border-2 border-white shadow-lg"><Image src={seller.avatar} alt={seller.name} width={44} height={44} className="h-11 w-11 rounded-full object-cover"/></Link>
            <button onClick={()=>setLiked(old=>isLiked?old.filter(x=>x!==clip.id):[...old,clip.id])} aria-label={isLiked?"Beğeniyi kaldır":"Videoyu beğen"} className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 text-white [text-shadow:0_1px_4px_#000] focus-visible:outline-white"><Heart size={27} strokeWidth={2.2} className={isLiked?"fill-[#F27A1A] text-[#F27A1A] drop-shadow":"drop-shadow"}/><span className="text-[10px] font-semibold">{compact(clip.likes+(isLiked?1:0))}</span></button>
            <button onClick={()=>setSheet("comments")} aria-label="Yorumları aç" className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 text-white [text-shadow:0_1px_4px_#000] focus-visible:outline-white"><MessageCircle size={26}/><span className="text-[10px] font-semibold">{compact(clip.comments+(comments[clip.id]?.length??0))}</span></button>
            <button onClick={()=>setSaved(old=>isSaved?old.filter(x=>x!==clip.id):[...old,clip.id])} aria-label={isSaved?"Kaydedilenlerden çıkar":"Videoyu kaydet"} className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 text-white [text-shadow:0_1px_4px_#000] focus-visible:outline-white"><Bookmark size={25} className={isSaved?"fill-white":""}/><span className="text-[10px] font-semibold">Kaydet</span></button>
            <button onClick={share} aria-label="Videoyu paylaş" className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 text-white [text-shadow:0_1px_4px_#000] focus-visible:outline-white"><Send size={24}/><span className="text-[10px] font-semibold">Paylaş</span></button>
          </div>

          <section className="absolute inset-x-0 z-20 px-4 pr-[76px]" style={{bottom:"156px"}}>
            <div className="mb-2 flex items-center gap-1.5">
              <Link href={"/magaza/"+seller.handle} className="text-[14px] font-bold text-white [text-shadow:0_1px_4px_#000]">{seller.name}</Link><BadgeCheck size={16} className="fill-[#2789D7] text-white"/>
              <button onClick={()=>setFollowing(old=>isFollowing?old.filter(x=>x!==clip.seller):[...old,clip.seller])} className="ml-1 min-h-8 rounded-md border border-white/80 px-2.5 text-[10px] font-bold text-white shadow-sm">{isFollowing?"Takip ediliyor":"Takip et"}</button>
            </div>
            <p className={"text-[12px] leading-[18px] text-white [text-shadow:0_1px_4px_#000] "+(expandedCaption?"":"line-clamp-2")}>{clip.caption}</p>
            <button onClick={()=>setExpandedCaption(v=>!v)} className="mt-0.5 text-[10px] font-semibold text-white/90 underline">{expandedCaption?"Daha az":"Daha fazla"}</button>
            <div className="mt-2 flex items-center gap-2 text-[10px] text-white/90 [text-shadow:0_1px_4px_#000]"><span className="flex min-w-0 items-center gap-1"><Music2 size={12}/>{clip.audio}</span><button onClick={()=>setShowCaptions(v=>!v)} aria-label="Altyazıları aç veya kapat" className={"rounded border border-white/70 px-1.5 py-0.5 text-[9px] font-bold "+(showCaptions?"bg-white text-black":"text-white")}>CC</button></div>
          </section>

          <div className="absolute inset-x-0 z-40 px-3" style={{bottom:"12px"}}>
            <div className="flex h-[76px] items-center gap-2 rounded-2xl border border-white/70 bg-white p-2 text-[#252525] shadow-xl">
              <button onClick={()=>openProduct(clip.product)} aria-label="Ürün detaylarını aç" className="flex min-w-0 flex-1 items-center gap-2 text-left">
                <Image src={product.image} alt={product.title} width={56} height={56} className="h-14 w-14 shrink-0 rounded-xl bg-[#F5F5F5] object-contain"/>
                <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-semibold">{product.title}</span><span className="mt-1 block text-[14px] font-extrabold">{money(product.price)} {product.oldPrice&&<><del className="ml-1 text-[10px] font-medium text-[#999]">{money(product.oldPrice)}</del><em className="ml-1 text-[9px] not-italic font-bold text-[#D65F20]">%{Math.round((1-product.price/product.oldPrice)*100)}</em></>}</span></span>
              </button>
              <button onClick={()=>addProduct(clip.product)} className={"flex h-11 min-w-[112px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 text-[12px] font-bold text-white transition "+(added?"bg-[#168A59]":"bg-[#F27A1A]")}>{added?<><Check size={17}/> Eklendi</>:"Sepete Ekle"}</button>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 z-40 h-[2px] bg-white/25"><div className="h-full bg-[#F27A1A] transition-[width] duration-150" style={{width:progress+"%"}}/></div>
        </article>;
      })}
      <div className="flex min-h-full snap-start items-center justify-center bg-[#171717] px-8 text-center"><div><p className="text-lg font-bold">Şimdilik bu kadar</p><p className="mt-2 text-sm text-white/70">Yeni fenomen videoları çok yakında burada.</p><button onClick={()=>feedRef.current?.scrollTo({top:0,behavior:"smooth"})} className="mt-5 rounded-full bg-[#F27A1A] px-5 py-3 text-sm font-bold">Başa dön</button></div></div>
    </div>

    {offline&&<div className="absolute left-3 top-[68px] z-[60] flex items-center gap-2 rounded-full bg-black/75 px-3 py-2 text-[11px] text-white"><WifiOff size={14}/> Çevrimdışısın</div>}

    {sheet&&<div className="absolute inset-0 z-[80] flex items-end bg-black/55" onClick={()=>setSheet(null)}>
      <section role="dialog" aria-modal="true" className="max-h-[84%] w-full overflow-y-auto rounded-t-[22px] bg-white px-4 pb-[calc(18px+env(safe-area-inset-bottom))] pt-3 text-[#242424] shadow-2xl" onClick={e=>e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#D8D8D8]"/>
        <div className="mb-4 flex items-center justify-between"><h2 className="text-[17px] font-bold">{sheet==="product"?"Ürün detayları":sheet==="comments"?"Yorumlar":sheet==="share"?"Paylaş":sheet==="search"?"Keşfet’te ara":"Buldabul’a giriş yap"}</h2><button onClick={()=>setSheet(null)} aria-label="Paneli kapat" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F4F4]"><X size={19}/></button></div>
        {sheet==="product"&&<div>
          <div className="flex gap-3"><Image src={products[activeProduct].image} alt={products[activeProduct].title} width={112} height={112} className="h-28 w-28 rounded-xl bg-[#F6F6F6] object-contain"/><div className="min-w-0 flex-1"><p className="text-[14px] font-semibold">{products[activeProduct].title}</p><p className="mt-2 text-[20px] font-extrabold">{money(products[activeProduct].price)}</p><p className="mt-1 text-[11px] text-[#777]">{products[activeProduct].availability==="out_of_stock"?"Stokta yok":"Stok bilgisi sipariş öncesi doğrulanır"}</p></div></div>
          <div className="mt-5"><p className="text-[12px] font-bold">Renk</p><div className="mt-2 flex gap-2">{[...new Set(products[activeProduct].variants.map(v=>v.color))].map(c=><button key={c} onClick={()=>setSelectedColor(c)} className={"min-h-10 rounded-lg border px-3 text-[12px] "+(selectedColor===c?"border-[#F27A1A] bg-[#FFF5ED] font-bold":"border-[#E5E5E5]")}>{c}</button>)}</div></div>
          <div className="mt-4"><p className="text-[12px] font-bold">Beden</p><div className="mt-2 flex gap-2">{[...new Set(products[activeProduct].variants.map(v=>v.size))].map(s=><button key={s} onClick={()=>setSelectedSize(s)} className={"min-h-10 min-w-10 rounded-lg border px-3 text-[12px] "+(selectedSize===s?"border-[#F27A1A] bg-[#FFF5ED] font-bold":"border-[#E5E5E5]")}>{s}</button>)}</div></div>
          <div className="mt-5 grid grid-cols-2 gap-2"><button onClick={()=>addProduct(activeProduct)} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#F27A1A] text-[13px] font-bold text-white">{added?<><Check size={17}/> Eklendi</>:"Sepete Ekle"}</button><Link href={"/urun/"+products[activeProduct].slug} className="flex min-h-12 items-center justify-center rounded-xl border border-[#DDD] text-[13px] font-bold">Ürüne Git</Link></div>
        </div>}
        {sheet==="comments"&&<div><div className="mb-4 space-y-3">{(comments[activeId]??[]).length===0?<p className="py-8 text-center text-sm text-[#888]">İlk yorumu sen yap.</p>:(comments[activeId]??[]).map((c,i)=><p key={i} className="rounded-xl bg-[#F6F6F6] px-3 py-3 text-sm">{c}</p>)}</div><div className="flex gap-2"><input value={comment} onChange={e=>setComment(e.target.value)} placeholder="Yorumunu yaz..." className="h-11 min-w-0 flex-1 rounded-full bg-[#F4F4F4] px-4 text-sm outline-none focus:ring-2 focus:ring-[#F27A1A]"/><button onClick={()=>{if(comment.trim()){setComments(old=>({...old,[activeId]:[...(old[activeId]??[]),comment.trim()]}));setComment("");}}} aria-label="Yorumu gönder" className="h-11 rounded-full bg-[#F27A1A] px-4 text-sm font-bold text-white">Gönder</button></div></div>}
        {sheet==="share"&&<button onClick={()=>{void navigator.clipboard?.writeText(window.location.href);setSheet(null);}} className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#F27A1A] font-bold text-white">Linki kopyala</button>}
        {sheet==="search"&&<form action="/ara" className="flex gap-2"><input name="q" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Fenomen veya ürün ara" className="h-12 min-w-0 flex-1 rounded-xl bg-[#F5F5F5] px-3 outline-none focus:ring-2 focus:ring-[#F27A1A]"/><button className="h-12 rounded-xl bg-[#F27A1A] px-4 font-bold text-white">Ara</button></form>}
        {sheet==="login"&&<div><p className="mb-5 text-sm leading-6 text-[#666]">Fenomenleri takip etmek ve etkileşimlerini hesabında saklamak için giriş yap.</p><Link href="/giris" className="flex min-h-12 items-center justify-center rounded-xl bg-[#F27A1A] font-bold text-white">Giriş yap</Link></div>}
      </section>
    </div>}
  </main>;
}
