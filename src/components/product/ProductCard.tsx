"use client";
import Image from "next/image";
import Link from "next/link";
import { Heart, Star, CheckCircle2 } from "lucide-react";
import { useFavorites } from "@/store/favorites";
import type { Product } from "@/types";
import { money } from "@/lib/utils";
import { SellerRepo } from "@/lib/repositories/SellerRepo";

export function ProductCard({ product: p }: { product: Product }) {
  const fav = useFavorites((s) => s.ids.includes(p.id));
  const toggle = useFavorites((s) => s.toggle);
  const seller = SellerRepo.byId(p.sellerId);
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return <article className="product-card group min-w-0 overflow-hidden rounded-[9px] border border-[#EEEEEE] bg-white transition duration-300 hover:-translate-y-0.5 hover:border-[#E2E2E2] hover:shadow-[0_7px_22px_rgba(0,0,0,.075)]">
    <div className="relative aspect-[4/5] overflow-hidden bg-[#F6F6F6]">
      <Link href={"/urun/" + p.slug} aria-label={p.title} className="absolute inset-0">
        <Image src={p.image} alt={p.title} fill sizes="(max-width:640px) 48vw,(max-width:1024px) 30vw,240px" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]" />
      </Link>
      <button onClick={() => toggle(p.id)} aria-label={fav ? "Favorilerden çıkar" : "Favorilere ekle"} aria-pressed={fav} className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#555] shadow-[0_1px_5px_rgba(0,0,0,.12)] transition duration-200 hover:scale-105 active:scale-90">
        <Heart size={17} strokeWidth={1.8} className={fav ? "fill-[#F27A1A] text-[#F27A1A]" : ""} />
      </button>
      {discount > 0 && <span className="absolute left-2 top-2 rounded-[3px] bg-[#E84C3D] px-1.5 py-1 text-[10px] font-bold text-white">%{discount}</span>}
      {p.badge && <span className="absolute bottom-2 left-2 rounded-[3px] bg-white/95 px-2 py-1 text-[9px] font-bold text-[#B95718] shadow-sm">{p.badge}</span>}
    </div>
    <div className="p-2.5 sm:p-3">
      <Link href={"/magaza/" + (seller?.handle ?? "")} className="flex min-w-0 items-center gap-1 text-[11px] font-bold text-[#444] hover:text-brand">
        <span className="truncate">{seller?.name ?? "Buldabul seçkisi"}</span><CheckCircle2 size={12} className="shrink-0 text-[#239A68]" />
      </Link>
      <Link href={"/urun/" + p.slug} className="mt-1 block min-h-[34px] text-[12px] leading-[17px] text-[#555] line-clamp-2 sm:text-[13px] sm:leading-[18px]">{p.title}</Link>
      <div className="mt-1.5 flex items-center gap-1 text-[10px] text-[#777] sm:text-[11px]">
        <Star size={12} className="fill-[#F5B900] text-[#F5B900]" /><b className="text-[#333]">{p.rating.toFixed(1)}</b><span>({p.reviewCount.toLocaleString("tr-TR")})</span>
      </div>
      <div className="mt-2 flex min-h-[36px] flex-col justify-end">
        {p.oldPrice && <span className="text-[10px] text-[#999] line-through">{money(p.oldPrice)}</span>}
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <b className="text-[14px] font-extrabold tracking-[-.2px] text-[#E66F18] sm:text-[16px]">{money(p.price)}</b>
          {discount >= 15 && <span className="text-[10px] font-bold text-[#15945C]">%{discount} indirim</span>}
        </div>
      </div>
    </div>
  </article>;
}
