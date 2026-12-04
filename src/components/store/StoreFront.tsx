"use client";
import Image from "next/image";
import { useMemo, useState } from "react";
import { Star, BadgeCheck } from "lucide-react";
import type { Seller, Product } from "@/types";
import { ProductGrid } from "@/components/product/ProductGrid";

export function StoreFront({ seller, products }: { seller: Seller; products: Product[] }) {
  const [tab,setTab]=useState("Ana Sayfa");
  const filtered=useMemo(()=>products,[products]);
  const shown=tab==="Fırsat Ürünleri"?filtered.filter(p=>!!p.oldPrice):filtered;
  return <main className="mx-auto max-w-[1180px] pb-10">
    <section className="relative h-[190px] overflow-hidden bg-[#E9E3DC] sm:h-[260px]">
      <Image src={seller.cover} alt={seller.name+" mağaza kapağı"} fill priority sizes="100vw" className="object-cover"/>
      <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent"/>
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-4 text-white sm:p-7">
        <div className="h-[58px] w-[58px] shrink-0 overflow-hidden rounded-full border-2 border-white bg-white p-0.5 shadow-lg sm:h-[72px] sm:w-[72px]"><Image src={seller.avatar} alt={seller.name} width={72} height={72} className="h-full w-full rounded-full object-cover"/></div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5"><h1 className="truncate text-[17px] font-extrabold sm:text-[23px]">{seller.name}</h1><BadgeCheck size={18} className="shrink-0 fill-[#2689D8] text-white"/></div>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-white/90 sm:text-xs"><span>{seller.followers} takipçi</span><span className="h-1 w-1 rounded-full bg-white/70"/><span className="flex items-center gap-1"><Star size={12} className="fill-[#FFC247] text-[#FFC247]"/>{seller.rating.toFixed(1)}</span></div>
        </div>
        <button type="button" className="shrink-0 rounded-lg border border-white/80 bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#D66D20] shadow-sm transition hover:bg-[#FFF5ED] sm:px-5 sm:text-sm">Takip Et</button>
      </div>
    </section>
    <nav className="sticky top-[54px] z-30 flex h-[52px] items-stretch gap-7 overflow-x-auto border-b border-[#EAEAEA] bg-white px-4 shadow-[0_2px_5px_rgba(0,0,0,.025)] scrollbar-hide sm:top-[62px] sm:px-6">
      {["Ana Sayfa","Tüm Ürünler","Fırsat Ürünleri"].map(item=><button key={item} onClick={()=>setTab(item)} className={"relative shrink-0 text-[14px] font-semibold transition "+(tab===item?"text-[#E8751C]":"text-[#777]")}>{item}{tab===item&&<span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t bg-[#F27A1A]"/>}</button>)}
    </nav>
    <div className="px-3 pt-5 sm:px-5">
      <div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] font-bold tracking-[.12em] text-[#E8751C]">FENOMEN MAĞAZASI</p><h2 className="mt-1 text-[20px] font-extrabold text-[#292929] sm:text-2xl">{tab==="Ana Sayfa"?"Öne çıkan ürünler":tab}</h2></div><span className="text-xs text-[#999]">{shown.length} ürün</span></div>
      {shown.length?<ProductGrid items={shown}/>:<div className="rounded-xl border border-[#EAEAEA] bg-white py-16 text-center text-sm text-[#888]">Bu mağazada henüz ürün bulunmuyor.</div>}
    </div>
  </main>;
}
