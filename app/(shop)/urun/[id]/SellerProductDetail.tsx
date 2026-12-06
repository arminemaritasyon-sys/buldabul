"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, BadgeCheck, ChevronLeft, ChevronRight, Heart, ImageOff, Share2, ShoppingCart, Truck, Package, RotateCcw, Check, X } from "lucide-react";
import { customerApi } from "../../../../lib/customer-client";
import { useMockAuth } from "../../components/AuthContext";
import { useFavorites } from "../../components/FavoritesContext";

type P = {
  id: string; ad: string; marka?: string; fiyat: number; eskiFiyat?: number | null;
  aciklama?: string; gorseller?: { id: string }[];
  renkler?: { id: string; ad: string; hex: string }[]; bedenler?: string[];
  stok?: { tip: "tek"; adet: number } | { tip: "matris"; hucreler: Record<string, number> };
  store: { name: string; handle: string; avatar?: string; verified?: boolean };
};
const mediaUrl=(id?:string)=>id?"/api/seller-media?id="+encodeURIComponent(id):"";
const money=(n:number)=>((n||0)/100).toLocaleString("tr-TR",{style:"currency",currency:"TRY"});

export default function SellerProductDetail({product:p}:{product:P}) {
  const { isLoggedIn } = useMockAuth();
  const { isFavorite, toggle: toggleFavorite } = useFavorites();
  const [image,setImage]=useState(0),[qty,setQty]=useState(1),[toast,setToast]=useState(""),[failed,setFailed]=useState<Record<string,boolean>>({});
  const [color,setColor]=useState<string|null>(null),[size,setSize]=useState<string|null>(null),[lightbox,setLightbox]=useState(false);
  const track=useRef<HTMLDivElement>(null);
  const stock=p.stok?.tip==="tek"?p.stok.adet:p.stok?.tip==="matris"?Object.values(p.stok.hucreler).reduce((a,b)=>a+b,0):0;
  const images=p.gorseller||[];
  useEffect(()=>{const el=track.current;if(!el)return;const fn=()=>setImage(Math.round(el.scrollLeft/el.clientWidth));el.addEventListener("scroll",fn,{passive:true});return()=>el.removeEventListener("scroll",fn)},[]);
  const chooseImage=(i:number)=>{setImage(i);track.current?.scrollTo({left:i*(track.current.clientWidth||1),behavior:"smooth"})};
  const add=async()=>{if(!isLoggedIn){setToast("Sepete eklemek için giriş yap");window.setTimeout(()=>{window.location.href="/giris?next="+encodeURIComponent("/urun/"+p.id)},650);return;}try{await customerApi("/api/customer/cart",{method:"POST",body:JSON.stringify({action:"add",productId:p.id,colorId:color||"",size:size||"",quantity:qty})});setToast("Ürün sepete eklendi");}catch{setToast("Ürün sepete eklenemedi. Tekrar dene");}window.setTimeout(()=>setToast(""),2200)};
  const gallery= <div className="relative overflow-hidden bg-white lg:rounded-2xl">
    <div ref={track} className="hide-scrollbar flex aspect-[4/5] snap-x snap-mandatory overflow-x-auto overscroll-x-contain touch-pan-x lg:hidden">
      {images.map((x,i)=><button type="button" key={x.id} onClick={()=>{setImage(i);setLightbox(true)}} className="relative h-full w-full shrink-0 snap-center bg-[#f0f0f0]" aria-label={"Görseli büyüt "+(i+1)}>
        {!failed[x.id]?<img src={mediaUrl(x.id)} alt={p.ad+" görsel "+(i+1)} fetchPriority={i===0?"high":"auto"} decoding="async" onError={()=>setFailed(v=>({...v,[x.id]:true}))} className="absolute inset-0 h-full w-full object-contain"/>:<span className="absolute inset-0 grid place-items-center text-[#999]"><ImageOff/></span>}
      </button>)}
    </div>
    <div className="hidden lg:flex lg:gap-3">
      <div className="flex max-h-[680px] w-[72px] shrink-0 flex-col gap-2 overflow-y-auto">{images.map((x,i)=><button key={x.id} onClick={()=>setImage(i)} className={"relative h-[88px] w-[72px] shrink-0 overflow-hidden rounded-xl bg-[#f2f2f2] "+(image===i?"border-2 border-[#f27a1a]":"")}>{!failed["t"+x.id]?<img src={mediaUrl(x.id)} alt="" loading="lazy" decoding="async" onError={()=>setFailed(v=>({...v,["t"+x.id]:true}))} className="absolute inset-0 h-full w-full object-contain"/>:null}</button>)}</div>
      <button onClick={()=>setLightbox(true)} className="relative aspect-[4/5] min-w-0 flex-1 overflow-hidden rounded-2xl bg-[#f2f2f2]">{images[image]&&!failed[images[image].id]?<img src={mediaUrl(images[image].id)} alt={p.ad} fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-contain"/>:<span className="absolute inset-0 grid place-items-center text-[#999]"><ImageOff/></span>}</button>
    </div>
    {images.length>1&&<span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-3 py-1 text-xs text-white backdrop-blur">{image+1} / {images.length}</span>}
    {images.length>1&&<div className="absolute bottom-3 left-3 flex gap-1.5 lg:hidden">{images.map((x,i)=><button key={x.id} onClick={()=>chooseImage(i)} aria-label={"Görsel "+(i+1)} className={"h-1.5 rounded-full "+(i===image?"w-5 bg-white":"w-1.5 bg-white/60")}/>)}</div>}
  </div>;
  return <div className="min-h-screen bg-[#f5f5f5] pb-28 text-[#222]">
    <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between border-b border-[#eee] bg-white/90 px-3 backdrop-blur-xl lg:hidden">
      <a href="/" className="grid h-10 w-10 place-items-center rounded-full" aria-label="Geri"><ArrowLeft size={20}/></a>
      <b className="mx-3 min-w-0 flex-1 truncate text-center text-sm">{p.ad}</b>
      <button onClick={()=>{if(navigator.share)void navigator.share({title:p.ad,url:location.href});else void navigator.clipboard?.writeText(location.href)}} className="grid h-10 w-10 place-items-center" aria-label="Paylaş"><Share2 size={19}/></button>
    </header>
    <main className="mx-auto max-w-[1280px] lg:px-5">
      <div className="hidden py-4 text-xs text-[#888] lg:block"><a href="/">Ana Sayfa</a> › <span className="text-[#444]">{p.ad}</span></div>
      <div className="grid items-start gap-3 lg:grid-cols-12">
        <div className="lg:sticky lg:top-5 lg:col-span-7">{gallery}
          {images.length>1&&<div className="mt-3 hidden gap-2 overflow-x-auto pb-1 lg:flex">{images.map((x,i)=><button key={x.id} onClick={()=>setImage(i)} className={"relative h-[76px] w-[64px] shrink-0 overflow-hidden rounded-xl border-2 bg-white "+(image===i?"border-[#f27a1a]":"border-transparent")}><img src={mediaUrl(x.id)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain"/></button>)}</div>}
        </div>
        <div className="space-y-3 px-4 lg:col-span-5 lg:px-0">
          <section className="rounded-2xl bg-white p-4">
            <div className="flex items-center justify-between">
              <a href={"/magaza/"+p.store.handle} className="flex min-h-11 min-w-0 items-center gap-2 text-[13px] font-semibold">
                {p.store.avatar?<img src={p.store.avatar} alt="" loading="lazy" className="h-9 w-9 shrink-0 rounded-full bg-[#eee] object-cover"/>:<span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eee]">{p.store.name.slice(0,1).toLocaleUpperCase("tr-TR")}</span>}
                <span className="min-w-0"><span className="block truncate">{p.store.name}</span><span className="block text-[11px] font-normal text-[#888]">{p.marka||"Satıcı mağazası"}</span></span>
                {p.store.verified&&<BadgeCheck size={15} className="shrink-0 text-[#f27a1a]"/>}<ChevronRight size={15}/>
              </a>
              <button onClick={()=>{if(navigator.share)void navigator.share({title:p.ad,url:location.href});else void navigator.clipboard?.writeText(location.href)}} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f5f5f5]"><Share2 size={18}/></button>
            </div>
            <h1 className="mt-2 text-[17px] font-semibold leading-6">{p.ad}</h1>
            <div className="mt-3 flex flex-wrap items-baseline gap-2"><b className="text-2xl font-bold text-[#f27a1a]">{money(p.fiyat)}</b>{p.eskiFiyat&&p.eskiFiyat>p.fiyat&&<del className="text-[13px] text-[#999]">{money(p.eskiFiyat)}</del>}</div>
            <p className={"mt-3 flex items-center gap-2 text-xs "+(stock===0?"text-[#888]":stock<=5?"text-[#c47b22]":"text-[#21864b]")}>{stock===0?<Package size={14}/>:<Truck size={14}/>} {stock===0?"Tükendi":stock<=5?"Son "+stock+" ürün":"Stokta"}</p>
            {!!p.renkler?.length&&<div className="mt-4"><p className="mb-2 text-[13px] text-[#777]">Renk: <b className="text-[#222]">{p.renkler.find(x=>x.id===color)?.ad||"Seçiniz"}</b></p><div className="flex flex-wrap gap-2">{p.renkler.map(x=><button key={x.id} onClick={()=>setColor(x.id)} aria-label={x.ad} className={"h-9 w-9 rounded-full border-2 "+(color===x.id?"border-[#f27a1a]":"border-[#ddd]")} style={{background:x.hex}}/>)}</div></div>}
            {!!p.bedenler?.length&&<div className="mt-4"><p className="mb-2 text-[13px] text-[#777]">Beden: <b className="text-[#222]">{size||"Seçiniz"}</b></p><div className="flex flex-wrap gap-2">{p.bedenler.map(x=><button key={x} onClick={()=>setSize(x)} className={"min-h-10 min-w-12 rounded-xl px-3 text-sm "+(size===x?"bg-[#222] text-white":"bg-[#f3f3f3]")}>{x}</button>)}</div></div>}
            <div className="mt-4 hidden items-center gap-3 lg:flex"><div className="flex h-[52px] items-center rounded-xl border border-[#eee]"><button onClick={()=>setQty(v=>Math.max(1,v-1))} className="h-12 px-4">−</button><span className="min-w-8 text-center tabular-nums">{qty}</span><button onClick={()=>setQty(v=>Math.min(Math.max(stock,1),v+1))} className="h-12 px-4">+</button></div><button disabled={!stock} onClick={add} className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#f27a1a] text-sm font-bold text-white disabled:opacity-40"><ShoppingCart size={18}/>Sepete Ekle</button></div>
          </section>
          <section className="rounded-2xl bg-white p-4"><a href={"/magaza/"+p.store.handle} className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-[#f1f1f1] font-semibold">{p.store.name.slice(0,1).toLocaleUpperCase("tr-TR")}</span><span className="min-w-0 flex-1"><b className="block truncate text-[15px]">{p.store.name}</b><small className="text-xs text-[#888]">Satıcı mağazası</small></span><ChevronRight size={18}/></a></section>
          <section className="divide-y divide-[#f0f0f0] rounded-2xl bg-white px-4"><div className="flex min-h-[52px] items-center gap-3 text-sm"><Truck size={20} className="text-[#888]"/>Tahmini teslimat: 1-2 iş günü</div><div className="flex min-h-[52px] items-center gap-3 text-sm"><Package size={20} className="text-[#888]"/>Güvenli alışveriş</div><div className="flex min-h-[52px] items-center gap-3 text-sm"><RotateCcw size={20} className="text-[#888]"/>İade koşulları mağaza politikasına göre</div></section>
        </div>
      </div>
      <div className="space-y-3 px-4 pb-10 pt-4 lg:px-0"><section><h2 className="mb-2 text-[18px] font-bold">Ürün Bilgileri</h2><div className="rounded-2xl bg-white p-4"><p className="whitespace-pre-line break-words text-[14px] leading-6 text-[#444]">{p.aciklama||"Bu ürün için henüz açıklama eklenmemiş."}</p>{p.marka&&<div className="mt-4 grid grid-cols-[40%_1fr] gap-3 border-t border-[#eee] py-3 text-sm"><span className="text-[#888]">Marka</span><span>{p.marka}</span></div>}</div></section></div>
    </main>
    <div className="fixed bottom-0 left-0 right-0 z-40 p-3 pb-[calc(env(safe-area-inset-bottom)+12px)] lg:hidden"><div className="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-3xl bg-white p-3 shadow-[0_8px_24px_rgba(0,0,0,.12)]"><div className="min-w-0"><b className="block whitespace-nowrap text-xl font-bold text-[#f27a1a]">{stock===0?"Tükendi":money(p.fiyat)}</b>{p.eskiFiyat&&<del className="text-xs text-[#999]">{money(p.eskiFiyat)}</del>}</div><div className="flex items-center gap-2"><div className="flex h-11 items-center rounded-xl border"><button onClick={()=>setQty(v=>Math.max(1,v-1))} className="h-11 px-3">−</button><span className="min-w-6 text-center text-sm">{qty}</span><button onClick={()=>setQty(v=>Math.min(Math.max(stock,1),v+1))} className="h-11 px-3">+</button></div><button disabled={!stock} onClick={add} className="flex h-12 min-w-32 items-center justify-center gap-2 rounded-2xl bg-[#f27a1a] px-4 text-sm font-bold text-white disabled:opacity-40"><ShoppingCart size={17}/>Sepete Ekle</button></div></div></div>
    {lightbox&&<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black p-4" onClick={()=>setLightbox(false)}><button onClick={()=>setLightbox(false)} className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white"><X/></button><button onClick={e=>{e.stopPropagation();chooseImage((image+images.length-1)%images.length)}} className="absolute left-2 text-white"><ChevronLeft size={30}/></button><div className="relative h-[85dvh] w-full max-w-3xl" onClick={e=>e.stopPropagation()}>{images[image]&&!failed[images[image].id]?<img src={mediaUrl(images[image].id)} alt={p.ad} className="h-full w-full object-contain"/>:null}</div><button onClick={e=>{e.stopPropagation();chooseImage((image+1)%images.length)}} className="absolute right-2 text-white"><ChevronRight size={30}/></button></div>}
    {toast&&<div role="status" className="fixed bottom-28 left-4 right-4 z-[110] rounded-xl bg-[#222] p-3 text-center text-sm text-white">{toast}</div>}
  </div>;
}
