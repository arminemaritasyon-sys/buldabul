"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { notFound } from "next/navigation";
import { Search, Star, BadgeCheck, ChevronRight, Heart, ShoppingBag } from "lucide-react";
import { SellerRepo } from "@/lib/repositories/SellerRepo";
import { ProductRepo } from "@/lib/repositories/ProductRepo";
import { ProductGrid } from "@/components/product/ProductGrid";

export default function Store({ params }: { params: { handle: string } }) {
  const seller = SellerRepo.byHandle(params.handle);
  if (!seller) notFound();
  const [query,setQuery]=useState("");
  const [tab,setTab]=useState("Ana Sayfa");
  const all=ProductRepo.bySeller(seller.id);
  const filtered=useMemo(()=>all.filter(p=>p.title.toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr"))),[all,query]);
  return <main className="mx-auto max-w-[1180px] pb-10">
    <section className="relative h-[190px] overflow-hidden bg-[#E9E3DC] sm:h-[260px]">
      <Image src={seller.cover} alt={seller.name+" mağaza kapağı"} fill priority sizes="100vw" className="object-cover"/>
      <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent"/>
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-4 text-white sm:p-7">
        <div className="h-[54px] w-[54px] shrink-0 rounded-full border-2 border-white bg-white p-0.5 shadow-lg sm:h-[68px] sm:w-[68px]"><Image src={seller.avatar} alt={seller.name} width={68} height={68} className="h-full w-full rounded-full object-cover"/></div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5"><h1 className="truncate text-[17px] font-extrabold sm:text-[23px]">{seller.name}</h1><BadgeCheck size={18} className="shrink-0 fill-[#2689D8] text-white"/></div>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-white/90 sm:text-xs"><span>{seller.followers} takipçi</span><span className="h-1 w-1 rounded-full bg-white/70"/><span className="flex items-center gap-1"><Star size={12} className="fill-[#FFC247] text-[#FFC247]"/>{seller.rating.toFixed(1)}</span></div>
        </div>
        <button className="shrink-0 rounded-lg border border-white/80 bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#D66D20] shadow-sm transition hover:bg-[#FFF5ED] sm:px-5 sm:text-sm">Takip Et</button>
      </div>
    </section>
    <div className="border-b border-[#EAEAEA] bg-white px-3 pb-3 pt-3 sm:px-5">
      <label className="flex h-[46px] items-center gap-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-3.5 focus-within:border-[#F27A1A]"><Search size={19} className="text-[#D97A32]"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Mağazada ara" className="h-full min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-[#888]"/></label>
    </div>
    <nav className="sticky top-[105px] z-20 flex h-[52px] items-stretch gap-7 overflow-x-auto border-b border-[#EAEAEA] bg-white px-4 scrollbar-hide sm:top-[104px] sm:px-6">
      {["Ana Sayfa","Tüm Ürünler","Fırsat Ürünleri"].map(item=><button key={item} onClick={()=>setTab(item)} className={"relative shrink-0 text-[14px] font-semibold transition "+(tab===item?"text-[#E8751C]":"text-[#777]")}>{item}{tab===item&&<span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t bg-[#F27A1A]"/>}</button>)}
    </nav>
    <div className="px-3 pt-5 sm:px-5">
      <div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] font-bold tracking-[.12em] text-[#E8751C]">FENOMEN MAĞAZASI</p><h2 className="mt-1 text-[20px] font-extrabold text-[#292929] sm:text-2xl">{tab==="Ana Sayfa"?"Öne çıkan ürünler":tab}</h2></div><span className="text-xs text-[#999]">{filtered.length} ürün</span></div>
      {filtered.length?<ProductGrid items={tab==="Fırsat Ürünleri"?filtered.filter(p=>!!p.oldPrice):filtered}/>:<div className="rounded-xl border border-[#EAEAEA] bg-white py-16 text-center text-sm text-[#888]">Bu aramayla eşleşen ürün bulunamadı.</div>}
    </div>
  </main>;
}
