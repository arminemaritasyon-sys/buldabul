"use client";
import Image from "next/image";
import Link from "next/link";
import { Heart, Star, ShoppingBag, Check } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/store/cart";
import { useFavorites } from "@/store/favorites";
import type { Product } from "@/types";
import { money } from "@/lib/utils";
import { SellerRepo } from "@/lib/repositories/SellerRepo";

export function ProductCard({ product: p }: { product: Product }) {
  const fav = useFavorites((s) => s.ids.includes(p.id));
  const toggle = useFavorites((s) => s.toggle);
  const seller = SellerRepo.byId(p.sellerId);
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const ribbon = discount > 0 ? "AVANTAJLI ÜRÜN" : p.badge ? "FENOMEN SEÇİMİ" : "BULDABUL SEÇKİSİ";
  return <article className="product-card group min-w-0 overflow-hidden rounded-[10px] border border-[#E5E5E5] bg-white transition duration-300 hover:-translate-y-0.5 hover:border-[#DADADA] hover:shadow-[0_7px_22px_rgba(0,0,0,.075)]">
    <div className="relative aspect-[4/5] overflow-hidden bg-white">
      <Link href={"/urun/" + p.slug} aria-label={p.title} className="absolute inset-0">
        <Image src={p.image} alt={p.title} fill sizes="(max-width:640px) 48vw,(max-width:1024px) 30vw,240px" className="object-contain p-1.5 transition-transform duration-500 ease-out group-hover:scale-[1.035]" />
      </Link>
      <button onClick={() => toggle(p.id)} aria-label={fav ? "Favorilerden çıkar" : "Favorilere ekle"} aria-pressed={fav} className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#444] shadow-[0_2px_8px_rgba(0,0,0,.15)] transition duration-200 hover:scale-105 active:scale-90">
        <Heart size={19} strokeWidth={1.8} className={fav ? "fill-[#F27A1A] text-[#F27A1A]" : ""} />
      </button>
      {discount > 0 && <span className="absolute bottom-2 left-2 rounded-[4px] bg-[#E84C3D] px-2 py-1 text-[11px] font-bold text-white">%{discount}</span>}
      <div className="absolute left-2 top-2 flex h-[48px] w-[48px] flex-col items-center justify-center rounded-full border-[2px] border-[#F8D76A] bg-[radial-gradient(circle_at_35%_25%,#E84B36,#8D1010_72%)] text-center text-[7px] font-semibold leading-[1.05] text-white shadow-[0_2px_5px_rgba(0,0,0,.22)] sm:h-[54px] sm:w-[54px] sm:text-[8px]"><span className="mb-0.5 text-[10px] leading-none text-[#FFD95A]">★</span><span>{ribbon}</span></div>
    </div>
    <div className="p-2.5 sm:p-3">
      <Link href={"/magaza/" + (seller?.handle ?? "")} className="flex min-w-0 items-center gap-1 text-[12px] font-bold text-[#333] hover:text-brand sm:text-[13px]">
        <span className="truncate">{seller?.name ?? "Buldabul seçkisi"}</span>
      </Link>
      <Link href={"/urun/" + p.slug} className="mt-1 block min-h-[38px] text-[13px] leading-[18px] text-[#4A4A4A] line-clamp-2 sm:text-[14px] sm:leading-5">{p.title}</Link>
      <div className="mt-1.5 flex items-center gap-1 text-[11px] text-[#666] sm:text-xs">
        <Star size={14} className="fill-[#F5B900] text-[#F5B900]" /><b className="text-[#333]">{p.rating.toFixed(1)}</b><span>({p.reviewCount.toLocaleString("tr-TR")})</span>
      </div>
      <div className="mt-2 flex min-h-[39px] flex-col justify-end">
        {p.oldPrice && <span className="text-[11px] text-[#999] line-through">{money(p.oldPrice)}</span>}
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <b className="text-[16px] font-extrabold tracking-[-.2px] text-[#E66F18] sm:text-[17px]">{money(p.price)}</b>
          {discount >= 15 && <span className="text-[11px] font-bold text-[#15945C]">%{discount} indirim</span>}
        </div>
      </div>
      <button type="button" onClick={() => { add({ productId: p.id, variantId: p.variants[0].id, quantity: 1 }); setAdded(true); }} className={"mt-2 flex h-9 w-full items-center justify-center gap-1.5 rounded-md border text-[12px] font-bold transition active:scale-[.98] sm:h-10 sm:text-[13px] " + (added ? "border-[#168A59] bg-[#EFF9F3] text-[#168A59]" : "border-[#F27A1A] bg-white text-[#E8751C] hover:bg-[#FFF5ED]")}>{added ? <Check size={15}/> : <ShoppingBag size={15}/>} {added ? "Sepete Eklendi" : "Sepete Ekle"}</button>
    </div>
  </article>;
}
