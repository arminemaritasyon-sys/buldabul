"use client";
import Link from"next/link";
import Image from"next/image";
import{useEffect,useState}from"react";
import{Clock3,ChevronRight}from"lucide-react";
import type{Product}from"@/types";
import{ProductCard}from"@/components/product/ProductCard";
export function FlashDeals({items}:{items:Product[]}){
 const[seconds,setSeconds]=useState(2*60*60+45*60+38);
 useEffect(()=>{const id=window.setInterval(()=>setSeconds(s=>s>0?s-1:2*60*60+45*60+38),1000);return()=>window.clearInterval(id)},[]);
 const hh=String(Math.floor(seconds/3600)).padStart(2,"0"),mm=String(Math.floor(seconds%3600/60)).padStart(2,"0"),ss=String(seconds%60).padStart(2,"0");
 return <section className="space-y-4">
  <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-brand">Sınırlı süre</p><h2 className="text-xl md:text-2xl font-bold">Flaş Ürünler</h2></div><div className="flex items-center gap-2"><Clock3 size={17} className="text-brand"/><span className="text-xs text-muted">Fırsat bitiyor</span><div className="flex gap-1 font-bold tabular-nums">{[hh,mm,ss].map((v,i)=><span key={i} className="rounded-md bg-[#292929] px-2 py-1.5 text-white text-sm">{v}</span>)}</div></div><Link href="/kategori/flas-urunler" className="hidden sm:flex items-center gap-1 text-sm font-semibold text-brand">Tümünü gör <ChevronRight size={16}/></Link></div>
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">{items.slice(0,10).map(p=><ProductCard key={p.id} product={p}/>)}</div>
 </section>
}
