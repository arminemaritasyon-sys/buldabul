"use client";
import Image from "next/image";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/store/cart";
import { useFavorites } from "@/store/favorites";
import type { Product } from "@/types";
import { money } from "@/lib/utils";

export function ProductCard({ product: p }: { product: Product }) {
  const fav = useFavorites((s) => s.ids.includes(p.id));
  const toggle = useFavorites((s) => s.toggle);
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const ribbon = discount > 0 ? "AVANTAJLI ÜRÜN" : p.badge ? "FENOMEN SEÇİMİ" : null;
  return <article className="product-card group min-w-0 overflow-hidden rounded-[10px] border border-[#ECECEC] bg-white transition duration-200 hover:border-[#DADADA] hover:shadow-[0_5px_18px_rgba(0,0,0,.055)]">
    <div className="relative aspect-[4/5] overflow-hidden bg-white">
      <Link href={"/urun/" + p.slug} aria-label={p.title} className="absolute inset-0">
        <Image src={p.image} alt={p.title} fill unoptimized sizes="(max-width:640px) 48vw,(max-width:1024px) 30vw,240px" className="object-contain p-1 transition-transform duration-300 ease-out group-hover:scale-[1.025]" />
      </Link>
      <button onClick={() => toggle(p.id)} aria-label={fav ? "Favorilerden çıkar" : "Favorilere ekle"} aria-pressed={fav} className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#444] shadow-[0_1px_5px_rgba(0,0,0,.12)] transition active:scale-90">
        <Heart size={18} strokeWidth={1.7} className={fav ? "fill-[#F27A1A] text-[#F27A1A]" : ""} />
      </button>
      {ribbon && <span className="absolute left-2 top-2 border-l-2 border-[#E87524] bg-white/95 px-1.5 py-1 text-[8px] font-bold tracking-[.045em] text-[#6A5140] sm:text-[9px]">{ribbon}</span>}
      {discount > 0 && <span className="absolute bottom-2 left-2 rounded-[2px] bg-[#E84C3D] px-1.5 py-1 text-[10px] font-bold text-white">%{discount}</span>}
    </div>
    <div className="px-2 pb-2.5 pt-2 sm:px-3 sm:pb-3">
      <span className="flex min-w-0 items-center gap-1.5 text-[10px] font-semibold leading-4 text-[#555] sm:text-[11px]">{p.sellerAvatar ? <Image src={p.sellerAvatar} alt="" width={18} height={18} unoptimized className="h-[18px] w-[18px] shrink-0 rounded-full border border-[#EAEAEA] object-cover"/> : <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#FFF0E4] text-[9px] font-bold text-[#D96719]">{(p.sellerName ?? "M").slice(0,1)}</span>}<span className="truncate">Satıcı: {p.sellerHandle ? "@"+p.sellerHandle : p.sellerName ?? "Mağaza"}</span></span>
      <Link href={"/urun/" + p.slug} className="mt-0.5 block min-h-[34px] text-[12px] leading-[17px] text-[#555] line-clamp-2 sm:text-[13px] sm:leading-[18px]">{p.title}</Link>
      <div className="mt-1 flex items-center gap-1 text-[10px] leading-4 text-[#777] sm:text-[11px]"><Star size={12} className="fill-[#E8AC32] text-[#E8AC32]" /><b className="font-semibold text-[#444]">{p.rating.toFixed(1)}</b><span>({p.reviewCount.toLocaleString("tr-TR")})</span></div>
      <div className="mt-1.5 flex min-h-[36px] flex-wrap items-end justify-between gap-x-1">
        <div className="flex min-w-0 flex-col leading-tight">
          {p.oldPrice && <span className="text-[10px] text-[#999] line-through">{money(p.oldPrice)}</span>}
          <b className="whitespace-nowrap text-[15px] font-extrabold tracking-[-.3px] text-[#D96719] sm:text-base">{money(p.price)}</b>
        </div>
        {discount >= 10 && <span className="mb-0.5 whitespace-nowrap text-[10px] font-bold text-[#16845A]">%{discount} indirim</span>}
      </div>
      <button type="button" onClick={() => { add({ productId: p.id, variantId: p.variants[0].id, quantity: 1 }); setAdded(true); }} className={"mt-2 flex h-8 w-full items-center justify-center rounded-[5px] text-[11px] font-bold transition active:scale-[.98] sm:h-9 sm:text-xs " + (added ? "bg-[#EAF5EE] text-[#168A59]" : "bg-[#F27A1A] text-white hover:bg-[#E56A0D]")}>{added ? "Sepete Eklendi" : "Sepete Ekle"}</button>
    </div>
  </article>;
}
