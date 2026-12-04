"use client";
import Link from "next/link";
import { Flame, ChevronRight } from "lucide-react";
import type { Product } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";

export function FlashDeals({ items }: { items: Product[] }) {
  return <section className="space-y-3.5">
    <div className="flex items-end justify-between gap-3">
      <div><p className="mb-1 flex items-center gap-1 text-[10px] font-bold tracking-[.12em] text-[#E8751C]"><Flame size={13}/> GÜNÜN FIRSATLARI</p><h2 className="text-[18px] font-extrabold tracking-[-.45px] text-[#292929] sm:text-[22px]">Flaş ürünler</h2></div>
      <Link href="/kategori/flas-urunler" className="flex shrink-0 items-center gap-0.5 pb-0.5 text-[11px] font-bold text-[#E8751C] sm:text-[13px]">Tümünü gör <ChevronRight size={15}/></Link>
    </div>
    <div className="grid grid-cols-2 gap-x-2.5 gap-y-3 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
      {items.slice(0, 10).map((p) => <ProductCard key={p.id} product={p}/>)}
    </div>
  </section>;
}
