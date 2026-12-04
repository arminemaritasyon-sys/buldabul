"use client";

import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { BadgeCheck, Bookmark, Check, Heart, MessageCircle, Pause, Play, Search, Send, Volume2, VolumeX, X, WifiOff, RefreshCw } from "lucide-react";
import { products, sellers } from "@/data/mock";
import { money } from "@/lib/utils";
import { useCart } from "@/store/cart";

const clips = [
  { id: "look-1", seller: 0, product: 0, video: "https://videos.pexels.com/video-files/29041748/12554717_640_360_50fps.mp4", poster: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85", caption: "Günlük kombinimin favorisi. Sizce nasıl olmuş?", likes: 1200, comments: 34, audio: "Orijinal ses · Derya" },
  { id: "look-2", seller: 2, product: 3, video: "https://videos.pexels.com/video-files/9947024/9947024-sd_640_360_30fps.mp4", poster: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85", caption: "Bakım rutinime eklediğim yeni favorim.", likes: 3400000, comments: 128, audio: "Orijinal ses · Selin" },
  { id: "look-3", seller: 4, product: 6, video: "https://videos.pexels.com/video-files/34633227/14679101_640_360_30fps.mp4", poster: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85", caption: "Dekorasyon favorisi", likes: 8600, comments: 92, audio: "Orijinal ses" },
];

const compact = (n:number) => n >= 1_000_000 ? (n/1_000_000).toFixed(1).replace(".",",")+" Mn" : n >= 1_000 ? (n/1_000).toFixed(1).replace(".",",")+" B" : String(n);

type Sheet = "product" | "comments" | "share" | "login" | "search" | null;

export default function KesfetPage() {
  const feedRef = useRef<HTMLDivElement>(null);
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isFeedScrolling, setIsFeedScrolling] = useState(false);
  const [loadedProductImage, setLoadedProductImage] = useState<number | null>(null);
  const productCardTouchY = useRef<number | null>(null);
  const sheetTouchStartY = useRef<number | null>(null);
  const playFeedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heartFeedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const videoTapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resumeAfterSheetRef = useRef(false);
  const [showPlayFeedback, setShowPlayFeedback] = useState(false);
  const [playFeedbackType, setPlayFeedbackType] = useState<"play"|"pause">("play");
  const [heartFeedback, setHeartFeedback] = useState<string|null>(null);
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());
  const [muted, setMuted] = useState(false);
  const [feed, setFeed] = useState<"following"|"for-you">("for-you");
  const [, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [liked, setLiked] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [following, setFollowing] = useState<number[]>([]);
  const [activeId, setActiveId] = useState(clips[0].id);
  const activeIdRef = useRef(activeId);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [viewportMetrics,setViewportMetrics] = useState({height:0,top:0,bottom:0});
  const [activeProduct, setActiveProduct] = useState(0);
  const [selectedSize, setSelectedSize] = useState("S");
  const [selectedColor, setSelectedColor] = useState("Siyah");
  const [added, setAdded] = useState(false);
  const [sheetExpanded, setSheetExpanded] = useState(false);
  
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<Record<string,string[]>>({});
  const [query, setQuery] = useState("");
  const [offline, setOffline] = useState(false);
  const [videoError, setVideoError] = useState<string[]>([]);
  const [loading, setLoading] = useState<string[]>(clips.map(c=>c.id));
  const addToCart = useCart(s=>s.add);
  const activeClip = clips.find(c=>c.id===activeId) ?? clips[0];
  const activeProductData = products[activeClip.product];
  const followingClips = useMemo(()=>clips.filter(c=>following.includes(c.seller)),[following]);
  const visibleClips = feed==="following" ? followingClips : clips;

  useEffect(() => {
    const root=feedRef.current;
    if(!root) return;
    const connection = typeof navigator !== "undefined" ? (navigator as Navigator & { connection?: { effectiveType?: string } }).connection : undefined;
    const slow = connection?.effectiveType === "2g" || connection?.effectiveType === "slow-2g";
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        const video=entry.target as HTMLVideoElement;
        const id=video.dataset.clipId ?? "";
        if(entry.isIntersecting && entry.intersectionRatio>=0.72){
          if(activeIdRef.current!==id){setProgress(0);activeIdRef.current=id;}
          setActiveId(id);
          videoRefs.current.forEach((other,key)=>{if(key!==id)other.pause();});
          if(!slow && !offline) void video.play().then(()=>setPlaying(true)).catch(()=>{ video.muted=true; setMuted(true); void video.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false)); });
          else {video.pause();setPlaying(false);}
        } else video.pause();
      });
    },{root,threshold:[0,0.72,1]});
    root.querySelectorAll("video").forEach(v=>observer.observe(v));
    return()=>observer.disconnect();
  },[offline,visibleClips]);

  useEffect(()=>{
    const previousPadding=document.body.style.paddingBottom;
    document.body.style.paddingBottom="0px";
    return()=>{document.body.style.paddingBottom=previousPadding;};
  },[]);

  useEffect(()=>{
    const update=()=>setOffline(!navigator.onLine);
    update(); window.addEventListener("online",update); window.addEventListener("offline",update);
    return()=>{window.removeEventListener("online",update);window.removeEventListener("offline",update);};
  },[]);

  useEffect(()=>{videoRefs.current.forEach(v=>{v.muted=muted;});},[muted]);

  useEffect(()=>{
    if(!sheet)return;
    const viewport=window.visualViewport;
    const update=()=>{
      const height=viewport?.height??window.innerHeight;
      const top=viewport?.offsetTop??0;
      setViewportMetrics({height,top,bottom:Math.max(0,window.innerHeight-(height+top))});
    };
    update();
    viewport?.addEventListener("resize",update);
    viewport?.addEventListener("scroll",update);
    window.addEventListener("resize",update);
    return()=>{
      viewport?.removeEventListener("resize",update);
      viewport?.removeEventListener("scroll",update);
      window.removeEventListener("resize",update);
    };
  },[sheet]);

  useEffect(()=>{
    const element=feedRef.current;
    if(!element) return;
    const body=document.body;
    const html=document.documentElement;
    const previousBodyOverflow=body.style.overflow;
    const previousHtmlOverflow=html.style.overflow;
    const previousBodyTouch=body.style.touchAction;
    const previousHtmlOverscroll=html.style.overscrollBehavior;
    if(sheet){
      const activeVideo=videoRefs.current.get(activeId);
      resumeAfterSheetRef.current=activeVideo?(!activeVideo.paused||activeVideo.readyState===0):true;
      element.style.overflowY="hidden";
      element.style.touchAction="none";
      body.style.overflow="hidden";
      body.style.touchAction="none";
      html.style.overflow="hidden";
      html.style.overscrollBehavior="none";
      videoRefs.current.forEach(v=>v.pause());
    } else {
      element.style.overflowY="auto";
      element.style.touchAction="pan-y";
      body.style.overflow=previousBodyOverflow;
      body.style.touchAction=previousBodyTouch;
      html.style.overflow=previousHtmlOverflow;
      html.style.overscrollBehavior=previousHtmlOverscroll;
      if(resumeAfterSheetRef.current){
        const activeVideo=videoRefs.current.get(activeId);
        if(activeVideo&&!offline)void activeVideo.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false));
        resumeAfterSheetRef.current=false;
      }
    }
    return ()=>{
      element.style.overflowY="auto";
      element.style.touchAction="pan-y";
      body.style.overflow=previousBodyOverflow;
      body.style.touchAction=previousBodyTouch;
      html.style.overflow=previousHtmlOverflow;
      html.style.overscrollBehavior=previousHtmlOverscroll;
    };
  },[sheet,activeId,offline]);

  const changeFeed=(next:"following"|"for-you")=>{
    const nextClips=next==="following"?followingClips:clips;
    setFeed(next);
    activeIdRef.current=nextClips[0]?.id??clips[0].id;
    setActiveId(nextClips[0]?.id??clips[0].id);
    setProgress(0);
    feedRef.current?.scrollTo({top:0,behavior:"auto"});
  };
  const toggleFollowing=(sellerId:number)=>{
    const next=following.includes(sellerId)?following.filter(id=>id!==sellerId):[...following,sellerId];
    setFollowing(next);
    if(feed==="following"){
      const first=clips.find(clip=>next.includes(clip.seller));
      activeIdRef.current=first?.id??clips[0].id;
      setActiveId(first?.id??clips[0].id);
      setProgress(0);
      feedRef.current?.scrollTo({top:0,behavior:"auto"});
    }
  };

  const handleFeedScroll=()=>{
    setIsFeedScrolling(true);
    if(scrollTimer.current) clearTimeout(scrollTimer.current);
    scrollTimer.current=setTimeout(()=>{setIsFeedScrolling(false);window.dispatchEvent(new CustomEvent("buldabul:feed-scroll",{detail:false}));},220);
  };
  const openComments=()=>setSheet("comments");

  const toggleSound=()=>{ const next=!muted; const video=videoRefs.current.get(activeId); if(video){video.muted=next; if(!next) void video.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false));} setMuted(next); };
  const handleVideoTap=(id:string)=>{
    if(videoTapTimer.current){
      clearTimeout(videoTapTimer.current);
      videoTapTimer.current=null;
      setLiked(old=>old.includes(id)?old:[...old,id]);
      setHeartFeedback(id);
      if(heartFeedbackTimer.current)clearTimeout(heartFeedbackTimer.current);
      heartFeedbackTimer.current=setTimeout(()=>setHeartFeedback(null),750);
      return;
    }
    videoTapTimer.current=setTimeout(()=>{videoTapTimer.current=null;toggleVideo(id);},230);
  };
  const toggleVideo=(id:string)=>{
    const video=videoRefs.current.get(id); if(!video)return;
    if(video.paused){
      void video.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false));
      setPlayFeedbackType("play");
      setShowPlayFeedback(true);
      if(playFeedbackTimer.current)clearTimeout(playFeedbackTimer.current);
      playFeedbackTimer.current=setTimeout(()=>setShowPlayFeedback(false),650);
    } else {
      video.pause();setPlaying(false);setPlayFeedbackType("pause");setShowPlayFeedback(true);
      if(playFeedbackTimer.current)clearTimeout(playFeedbackTimer.current);
      playFeedbackTimer.current=setTimeout(()=>setShowPlayFeedback(false),650);
    }
  };
  const openProduct=(productIndex:number)=>{const first=products[productIndex].variants[0];setActiveProduct(productIndex);setAdded(false);setSelectedSize(first?.size??"Standart");setSelectedColor(first?.color??"Standart");setSheetExpanded(false);setSheet("product");};
  const addProduct=(productIndex:number)=>{
    const p=products[productIndex]; const variant=p.variants.find(v=>v.size===selectedSize&&v.color===selectedColor)??p.variants[0];
    addToCart({productId:p.id,variantId:variant.id,quantity:1}); setAdded(true); if(typeof navigator!=="undefined"&&"vibrate" in navigator)navigator.vibrate?.(12);
  };
  const share=async()=>{
    const url=typeof window!=="undefined"?window.location.origin+"/kesfet":"";
    try{if(navigator.share)await navigator.share({title:"Buldabul",text:activeClip.caption,url});else{await navigator.clipboard.writeText(url);setSheet("share");}}
    catch{}
  };

  return <div className={"relative isolate "+(sheet?"z-[80] ":"")+"h-[calc(100dvh-56px-env(safe-area-inset-bottom))] min-h-[480px] overflow-hidden bg-black text-white md:mx-auto md:my-5 md:h-[min(900px,calc(100dvh-40px))] md:max-w-[480px] md:rounded-[22px] md:shadow-2xl"}>
    <style jsx global>{`@keyframes heartPop{0%{transform:scale(.35);opacity:0}42%{transform:scale(1.08);opacity:1}100%{transform:scale(1);opacity:0}}`}</style>
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[148px] bg-gradient-to-b from-black/45 to-transparent"/>
    <header className="absolute inset-x-0 top-0 z-40 flex h-[calc(60px+env(safe-area-inset-top))] items-center justify-between px-3 pt-[env(safe-area-inset-top)]">
      <Link href="/" aria-label="Buldabul ana sayfa" className="text-[18px] font-bold tracking-[-.8px] text-white drop-shadow">buldabul<span className="text-[#F27A1A]">.</span></Link>
      <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-5">
        <button onClick={()=>changeFeed("following")} className={"relative min-h-[44px] py-[14px] text-[13px] "+(feed==="following"?"font-bold text-white after:absolute after:bottom-[8px] after:left-0 after:h-[2px] after:w-full after:bg-[#F27A1A]":"font-medium text-white/70")}>Takip</button>
        <button onClick={()=>changeFeed("for-you")} className={"relative min-h-[44px] py-[14px] text-[13px] "+(feed==="for-you"?"font-bold text-white after:absolute after:bottom-[8px] after:left-0 after:h-[2px] after:w-full after:bg-[#F27A1A]":"font-medium text-white/70")}>Senin için</button>
      </div>
      <div className="flex items-center gap-1">
        <button onClick={()=>setSheet("search")} aria-label="Keşfet içinde ara" className="flex h-11 w-11 items-center justify-center rounded-full text-white drop-shadow focus-visible:outline-white"><Search size={22}/></button>
        <button onClick={toggleSound} aria-label={muted?"Videonun sesini aç":"Videonun sesini kapat"} className="flex h-11 w-11 items-center justify-center rounded-full text-white drop-shadow focus-visible:outline-white">{muted?<VolumeX size={21}/>:<Volume2 size={21}/>}</button>

      </div>
    </header>

    <div ref={feedRef} onScroll={handleFeedScroll} className="h-full snap-y snap-mandatory overflow-y-auto overscroll-y-none touch-pan-y scrollbar-hide">
      {visibleClips.length===0 ? <div className="flex h-full min-h-full snap-start items-center justify-center px-8 text-center"><div><p className="text-lg font-bold">Henüz takip ettiğin fenomen yok</p><p className="mt-2 text-sm text-white/75">Takip ettiğin fenomenlerin videoları burada görünecek.</p><div className="mt-5 flex justify-center gap-3">{[0,2,4].map(id=><button key={id} onClick={()=>toggleFollowing(id)} className="flex flex-col items-center gap-2"><Image src={sellers[id].avatar} alt={sellers[id].name} width={52} height={52} className="h-[52px] w-[52px] rounded-full border-2 border-white object-cover"/><span className="text-[11px]">{sellers[id].name.split(" ")[0]}</span></button>)}</div></div></div> : visibleClips.map((clip,index)=>{
        const seller=sellers[clip.seller], isLiked=liked.includes(clip.id), isSaved=saved.includes(clip.id), isFollowing=following.includes(clip.seller);
        const isActive=activeId===clip.id;
        return <article key={clip.id} className="relative h-full min-h-full snap-start snap-always overflow-hidden bg-[#171717]">
          <video ref={el=>{if(el)videoRefs.current.set(clip.id,el);else videoRefs.current.delete(clip.id);}} data-clip-id={clip.id} className="absolute inset-0 z-[1] h-full w-full bg-[#171717] object-cover" src={clip.video} muted={muted} loop playsInline preload={index===0?"auto":"metadata"} poster={clip.poster} onCanPlay={e=>{setLoading(old=>old.filter(x=>x!==clip.id));if(isActive&&!offline&&!sheet)void e.currentTarget.play().catch(()=>{});}} onWaiting={()=>setLoading(old=>old.includes(clip.id)?old:[...old,clip.id])} onTimeUpdate={e=>{if(isActive&&e.currentTarget.duration)setProgress(e.currentTarget.currentTime/e.currentTarget.duration*100);}} onError={()=>{setVideoError(old=>[...old,clip.id]);setLoading(old=>old.filter(x=>x!==clip.id));}} onClick={()=>handleVideoTap(clip.id)} onPlay={()=>{if(activeIdRef.current===clip.id)setPlaying(true);}} onPause={()=>{if(activeIdRef.current===clip.id)setPlaying(false);}}/>
          {loading.includes(clip.id)&&<div className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center bg-black/10"><div className="h-7 w-7 animate-spin rounded-full border-2 border-white/35 border-t-white"/></div>}
          <div className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-black/65 via-transparent to-black/20"/>
          {videoError.includes(clip.id)&&<div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/60 text-sm"><p>Video yüklenemedi</p><button onClick={()=>{setVideoError(old=>old.filter(x=>x!==clip.id));setLoading(old=>[...old,clip.id]);const v=videoRefs.current.get(clip.id);if(v){v.load();void v.play().catch(()=>{});}}} className="flex min-h-11 items-center gap-2 rounded-full bg-white px-4 font-semibold text-black"><RefreshCw size={15}/> Tekrar dene</button></div>}
          {isActive&&showPlayFeedback&&<div key={playFeedbackType} className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 animate-[pulse_650ms_ease-out] items-center justify-center rounded-full bg-black/40 text-white shadow-lg">{playFeedbackType==="pause"?<Pause size={30} fill="currentColor"/>:<Play size={30} fill="currentColor"/>}</div>}
          {isActive&&heartFeedback===clip.id&&<div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"><Heart size={104} strokeWidth={1.2} className="animate-[heartPop_520ms_ease-out_both] fill-[#FF304F] text-[#FF304F] drop-shadow-[0_4px_18px_rgba(0,0,0,.45)]"/></div>}
          
          <div className="absolute right-2 z-30 flex flex-col items-center gap-3" style={{bottom:"132px"}}>
            <Link href={"/magaza/"+seller.handle} aria-label={seller.name+" profilini aç"} className="mb-1 flex h-12 w-12 items-center justify-center rounded-full border-2 border-white shadow-lg"><Image src={seller.avatar} alt={seller.name} width={44} height={44} className="h-11 w-11 rounded-full object-cover"/></Link>
            <button onClick={()=>setLiked(old=>isLiked?old.filter(x=>x!==clip.id):[...old,clip.id])} aria-label={isLiked?"Beğeniyi kaldır":"Videoyu beğen"} className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 text-white [text-shadow:0_1px_4px_#000] focus-visible:outline-white"><Heart size={27} strokeWidth={2.2} className={isLiked?"fill-[#FF304F] text-[#FF304F] drop-shadow":"fill-white text-white drop-shadow"}/><span className="text-[10px] font-semibold">{compact(clip.likes+(isLiked?1:0))}</span></button>
            <button onClick={openComments} aria-label="Yorumları aç" className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 text-white [text-shadow:0_1px_4px_#000] focus-visible:outline-white"><MessageCircle size={26} fill="white" stroke="white" className="drop-shadow"/><span className="text-[10px] font-semibold">{compact(clip.comments+(comments[clip.id]?.length??0))}</span></button>
            <button onClick={()=>setSaved(old=>isSaved?old.filter(x=>x!==clip.id):[...old,clip.id])} aria-label={isSaved?"Kaydedilenlerden çıkar":"Videoyu kaydet"} className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 text-white [text-shadow:0_1px_4px_#000] focus-visible:outline-white"><Bookmark size={25} fill="white" stroke="white" className="drop-shadow"/></button>
            <button onClick={share} aria-label="Videoyu paylaş" className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 text-white [text-shadow:0_1px_4px_#000] focus-visible:outline-white"><Send size={24} fill="white" stroke="white" className="drop-shadow"/></button>
          </div>

          <section className="absolute inset-x-0 z-20 px-4 pr-[76px]" style={{bottom:"116px"}}>
            <div className="mb-0 flex items-center gap-1.5">
              <Link href={"/magaza/"+seller.handle} className="text-[14px] font-bold text-white [text-shadow:0_1px_4px_#000]">{seller.name}</Link><BadgeCheck size={15} className="fill-white text-[#F27A1A]"/>
              <button onClick={()=>toggleFollowing(clip.seller)} className="ml-1 min-h-7 rounded-full border border-white/80 px-2.5 text-[10px] font-semibold text-white shadow-sm">{isFollowing?"Takip ediliyor":"Takip et"}</button>
            </div>
            <p className="mt-1 max-w-[min(72vw,320px)] text-[12px] leading-4 text-white [text-shadow:0_1px_5px_#000]">{clip.caption}</p>
          </section>

          <div className="absolute inset-x-0 bottom-0 z-40 h-[2px] bg-white/25"><div className="h-full bg-[#F27A1A] transition-[width] duration-150" style={{width:progress+"%"}}/></div>
        </article>;
      })}
      {visibleClips.length>0&&feed==="for-you"&&<div className="flex min-h-full snap-start items-center justify-center bg-[#171717] px-8 text-center"><div><p className="text-lg font-bold">Şimdilik bu kadar</p><p className="mt-2 text-sm text-white/70">Yeni fenomen videoları çok yakında burada.</p><button onClick={()=>feedRef.current?.scrollTo({top:0,behavior:"smooth"})} className="mt-5 rounded-full bg-[#F27A1A] px-5 py-3 text-sm font-bold">Başa dön</button></div></div>}
    </div>

    {visibleClips.length>0&&<div
      className="absolute inset-x-0 z-[55] px-3"
      style={{bottom:"calc(12px + env(safe-area-inset-bottom))"}}
      onTouchStart={e=>{productCardTouchY.current=e.touches[0]?.clientY??null;}}
      onTouchMove={e=>{const y=e.touches[0]?.clientY;if(y==null||productCardTouchY.current==null)return;const delta=productCardTouchY.current-y;productCardTouchY.current=y;if(feedRef.current)feedRef.current.scrollTop+=delta;e.preventDefault();}}
      onTouchEnd={()=>{productCardTouchY.current=null;}}
    >
      <div className="pointer-events-auto flex h-[76px] items-center gap-2 rounded-[22px] border border-white/45 bg-white/25 p-2 text-white shadow-[0_8px_32px_rgba(0,0,0,.22)] backdrop-blur-2xl backdrop-saturate-150 ring-1 ring-white/15">
        <button onClick={()=>openProduct(activeClip.product)} aria-label="Ürün detaylarını aç" className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/35 bg-white/20">
            {loadedProductImage!==activeClip.product&&<span className="absolute inset-0 animate-pulse bg-gradient-to-r from-white/10 via-white/45 to-white/10"/>}
            <Image src={activeProductData.image} alt={activeProductData.title} width={56} height={56} className={"h-14 w-14 rounded-xl object-contain transition-opacity "+(loadedProductImage===activeClip.product?"opacity-100":"opacity-0")} onLoad={()=>setLoadedProductImage(activeClip.product)} onError={()=>setLoadedProductImage(null)}/>
          </span>
          <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-semibold text-white [text-shadow:0_1px_5px_rgba(0,0,0,.55)]">{activeProductData.title}</span><span className="mt-1 inline-flex max-w-full items-center rounded-lg bg-white/90 px-2 py-1 text-[14px] font-extrabold text-[#202020] shadow-sm">{money(activeProductData.price)} {activeProductData.oldPrice != null && activeProductData.oldPrice > 0 && <><del className="ml-1 text-[10px] font-medium text-[#858585]">{money(activeProductData.oldPrice)}</del><em className="ml-1 text-[9px] not-italic font-bold text-[#E65C24]">%{Math.round((1-activeProductData.price/activeProductData.oldPrice)*100)}</em></>}</span></span>
        </button>
        <button onClick={()=>openProduct(activeClip.product)} className="flex h-11 min-w-[112px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/50 bg-[#F27A1A] px-3 text-[12px] font-bold text-white shadow-lg backdrop-blur-xl transition hover:bg-[#E66B12]">Sepete Ekle</button>
      </div>
    </div>}

    {offline&&<div className="absolute left-3 top-[68px] z-[60] flex items-center gap-2 rounded-full bg-black/75 px-3 py-2 text-[11px] text-white"><WifiOff size={14}/> Çevrimdışısın</div>}

    {sheet&&typeof document!=="undefined"&&createPortal(<div style={{top:viewportMetrics.top,bottom:viewportMetrics.bottom}} className="fixed inset-x-0 z-[120] flex items-end bg-black/60 overscroll-none touch-none" onTouchMove={e=>{if(e.target===e.currentTarget)e.preventDefault();}} onWheel={e=>{if(e.target===e.currentTarget)e.preventDefault();}} onClick={()=>setSheet(null)}>
      <section role="dialog" aria-modal="true" style={sheet!=="product"&&viewportMetrics.height?{maxHeight:`${Math.max(240,viewportMetrics.height-16)}px`}:undefined} className={"relative z-[121] w-full touch-pan-y overscroll-y-contain overflow-y-auto rounded-t-[22px] bg-white px-4 pb-[calc(28px+env(safe-area-inset-bottom))] pt-2.5 text-[#242424] shadow-2xl transition-[max-height] duration-300 "+(sheet==="product"?(sheetExpanded?"max-h-[92dvh]":"max-h-[58dvh]"):"max-h-[calc(100%-72px-env(safe-area-inset-bottom))]") } onClick={e=>e.stopPropagation()} onTouchStart={e=>{sheetTouchStartY.current=e.touches[0]?.clientY??null;}} onTouchEnd={e=>{const start=sheetTouchStartY.current;const end=e.changedTouches[0]?.clientY??start;sheetTouchStartY.current=null;if(start===null||end===null||e.currentTarget.scrollTop>2)return;const delta=end-start;if(sheet==="product"&&delta< -55)setSheetExpanded(true);else if(sheet==="product"&&delta>55&&sheetExpanded)setSheetExpanded(false);else if(delta>85)setSheet(null);}}>
        <button type="button" aria-label={sheetExpanded?"Ürün panelini küçült":"Ürün panelini genişlet"} onClick={()=>setSheetExpanded(v=>!v)} className="mx-auto mb-2.5 flex h-5 w-12 items-center justify-center"><span className="h-1 w-9 rounded-full bg-[#D8D8D8]"/></button>
        <div className="mb-2 flex items-center justify-between"><h2 className="text-[16px] font-bold">{sheet==="product"?"Ürün detayları":sheet==="comments"?"Yorumlar":sheet==="share"?"Paylaş":sheet==="search"?"Keşfet’te ara":"Buldabul’a giriş yap"}</h2><button onClick={()=>setSheet(null)} aria-label="Paneli kapat" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F4F4]"><X size={19}/></button></div>
        {sheet==="product"&&<div className="pb-1">
          <div className="flex items-center gap-3">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#F5F5F2]">
              <Image src={products[activeProduct].image} alt={products[activeProduct].title} width={160} height={160} className="h-full w-full object-contain p-1"/>
              <button onClick={()=>setSaved(old=>old.includes(activeClip.id)?old.filter(x=>x!==activeClip.id):[...old,activeClip.id])} aria-label="Ürünü kaydet" className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#222] shadow-sm"><Bookmark size={15}/></button>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] font-semibold leading-[1.3] tracking-[-.35px] text-[#171717]">{products[activeProduct].title}</h3>
              <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-[#777]"><span className="text-[#E4A52B]">★</span><span className="font-semibold text-[#333]">{products[activeProduct].rating.toFixed(1)}</span><span>·</span><span>{compact(products[activeProduct].reviewCount)} değerlendirme</span></div>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="text-[19px] font-bold tracking-[-.6px] text-[#171717]">{money(products[activeProduct].price)}</span>
                {products[activeProduct].oldPrice&&<><del className="text-[11px] text-[#999]">{money(products[activeProduct].oldPrice!)}</del><span className="rounded-md bg-[#FFE9E8] px-1.5 py-0.5 text-[10px] font-bold text-[#E34A4A]">%{Math.round((1-products[activeProduct].price/products[activeProduct].oldPrice!)*100)}</span></>}
              </div>
            </div>
          </div>
          <div className="my-3 h-px bg-[#EEEEEB]"/>
          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <div className="flex items-center justify-between gap-1"><p className="text-[11px] font-semibold text-[#262626]">Renk</p><span className="truncate text-[10px] text-[#999]">{selectedColor}</span></div>
              <div className="mt-2 flex flex-wrap gap-2">{[...new Set(products[activeProduct].variants.map(v=>v.color))].map((color,i)=><button key={color} onClick={()=>setSelectedColor(color)} aria-label={color} aria-pressed={selectedColor===color} className={"flex h-8 items-center gap-1.5 rounded-full border px-2.5 transition "+(selectedColor===color?"border-[#222] bg-[#F7F7F7]":"border-[#E7E7E4] bg-white")}><span className="h-3.5 w-3.5 rounded-full border border-black/10" style={{backgroundColor:(/siyah|black/i.test(color)?"#242424":/beyaz|white/i.test(color)?"#FFFFFF":/krem|bej|cream/i.test(color)?"#E9DCC8":/gold|altın/i.test(color)?"#D6B15D":/silver|gümüş/i.test(color)?"#C7C9CC":/kahve|kahverengi/i.test(color)?"#80583D":/terracotta|kiremit/i.test(color)?"#B86D52":/rose|pembe/i.test(color)?"#D99AA8":"#D7D7D7")}}/><span className="text-[10px] text-[#555]">{color}</span></button>)}</div>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#262626]">Seçenek</p>
              <div className="mt-2 flex flex-wrap gap-1.5">{[...new Set(products[activeProduct].variants.map(v=>v.size))].map(option=><button key={option} onClick={()=>setSelectedSize(option)} className={"flex min-h-8 items-center justify-center rounded-lg border px-2.5 text-[10px] transition "+(selectedSize===option?"border-[#202020] bg-[#202020] font-semibold text-white":"border-[#E7E7E4] bg-white text-[#555]")}>{option}</button>)}</div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2"><button onClick={()=>addProduct(activeProduct)} className={"flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl text-[11px] font-semibold text-white shadow-[0_6px_16px_rgba(0,0,0,.10)] transition active:scale-[.98] "+(added?"bg-[#168A59]":"bg-[#F27A1A] hover:bg-[#E66B12]")}>{added?<><Check size={16}/> Sepete eklendi</>:"Sepete Ekle"}</button><Link href={"/urun/"+products[activeProduct].slug} className="flex h-[44px] items-center justify-center rounded-xl border border-[#E7E7E4] px-4 text-[10px] font-semibold text-[#262626]">Ürüne Git</Link></div>
        </div>}
        {sheet==="comments"&&<div><div className="mb-4 space-y-3">{(comments[activeId]??[]).length===0?<p className="py-8 text-center text-sm text-[#888]">İlk yorumu sen yap.</p>:(comments[activeId]??[]).map((c,i)=><p key={i} className="rounded-xl bg-[#F6F6F6] px-3 py-3 text-sm">{c}</p>)}</div><div className="sticky bottom-[-1px] -mx-4 mt-2 flex shrink-0 items-center gap-2 border-t border-[#EEEEEE] bg-white px-4 pb-2 pt-3"><input value={comment} onChange={e=>setComment(e.target.value)} inputMode="text" autoComplete="off" placeholder="Yorumunu yaz..." className="h-11 min-w-0 flex-1 rounded-full bg-[#F4F4F4] px-4 text-base outline-none focus:ring-2 focus:ring-[#F27A1A]"/><button onClick={()=>{if(comment.trim()){setComments(old=>({...old,[activeId]:[...(old[activeId]??[]),comment.trim()]}));setComment("");}}} aria-label="Yorumu gönder" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F27A1A] text-white"><Send size={19}/></button></div></div>}
        {sheet==="share"&&<button onClick={()=>{void navigator.clipboard?.writeText(window.location.href);setSheet(null);}} className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#F27A1A] font-bold text-white">Linki kopyala</button>}
        {sheet==="search"&&<form action="/ara" className="flex gap-2"><input name="q" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Fenomen veya ürün ara" className="h-12 min-w-0 flex-1 rounded-xl bg-[#F5F5F5] px-3 text-base outline-none focus:ring-2 focus:ring-[#F27A1A]"/><button className="h-12 rounded-xl bg-[#F27A1A] px-4 font-bold text-white">Ara</button></form>}
        {sheet==="login"&&<div><p className="mb-5 text-sm leading-6 text-[#666]">Fenomenleri takip etmek ve etkileşimlerini hesabında saklamak için giriş yap.</p><Link href="/giris" className="flex min-h-12 items-center justify-center rounded-xl bg-[#F27A1A] font-bold text-white">Giriş yap</Link></div>}
      </section>
    </div>,document.body)}
  </div>;
}
