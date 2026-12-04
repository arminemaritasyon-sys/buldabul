"use client";
import Image from"next/image";
import Link from"next/link";
import{Heart,Star,Truck,Flame,Zap}from"lucide-react";
import{useFavorites}from"@/store/favorites";
import{useCart}from"@/store/cart";
import type{Product}from"@/types";
import{money}from"@/lib/utils";
import{SellerRepo}from"@/lib/repositories/SellerRepo";
export function ProductCard({product:p}:{product:Product}){
 const fav=useFavorites(s=>s.ids.includes(p.id));const toggle=useFavorites(s=>s.toggle);const add=useCart(s=>s.add);const seller=SellerRepo.byId(p.sellerId);
 const discount=p.oldPrice?Math.round((1-p.price/p.oldPrice)*100):0;
 return <article className="min-w-0 overflow-hidden rounded-lg border border-[#EEEEEE] bg-white shadow-[0_1px_5px_rgba(0,0,0,.035)] transition-shadow hover:shadow-[0_5px_18px_rgba(0,0,0,.08)]">
  <div className="relative aspect-square overflow-hidden bg-[#F7F7F7]">
   <Link href={"/urun/"+p.slug} aria-label={p.title}><Image src={p.image} alt={p.title} fill sizes="(max-width:640px) 48vw,(max-width:1024px) 30vw,240px" className="object-cover transition-transform duration-500 hover:scale-[1.04]"/></Link>
   <button onClick={()=>toggle(p.id)} aria-label={fav?"Favorilerden çıkar":"Favorilere ekle"} aria-pressed={fav} className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform active:scale-90"><Heart size={19} strokeWidth={1.8} className={fav?"fill-[#F27A1A] text-[#F27A1A]":"text-[#555]"} /></button>
   {discount>0&&<span className="absolute left-2 top-2 rounded px-2 py-1 text-[11px] font-bold text-white bg-[#E84C3D]">%{discount} indirim</span>}
   <div className="absolute bottom-2 left-2 flex flex-wrap gap-1">{p.badge&&<span className="rounded bg-[#F27A1A] px-2 py-1 text-[10px] font-bold text-white">{p.badge}</span>}{p.sold>250&&<span className="rounded bg-white/95 px-2 py-1 text-[10px] font-bold text-[#444]">Çok satan</span>}</div>
  </div>
  <div className="p-2.5 md:p-3">
   <Link href={"/magaza/"+seller?.handle} className="block truncate text-sm font-bold text-[#333] hover:text-[#F27A1A]">{seller?.name??"Buldabul seçkisi"}</Link>
   <Link href={"/urun/"+p.slug} className="mt-1 block min-h-10 text-sm leading-5 text-[#555] line-clamp-2">{p.title}</Link>
   <div className="mt-1.5 flex items-center gap-1 text-xs"><Star size={13} className="fill-[#F5B900] text-[#F5B900]"/><b>{p.rating.toFixed(1)}</b><span className="text-[#999]">({p.reviewCount.toLocaleString("tr-TR")})</span></div>
   <div className="mt-2 flex min-h-10 flex-col justify-end">{p.oldPrice&&<span className="text-xs text-[#999] line-through">{money(p.oldPrice)}</span>}<div className="flex items-center gap-2"><b className="text-base font-extrabold text-[#F27A1A]">{money(p.price)}</b>{discount>=15&&<span className="text-[11px] font-bold text-[#15945C]">-%{discount}</span>}</div></div>
   <div className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-[#15945C]"><Truck size={13}/> Kargo bedava</div>
   <button onClick={()=>add({productId:p.id,variantId:p.variants[0]?.id??"",quantity:1})} className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#F27A1A] py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#E06A0D] active:scale-[.99]"><Zap size={15}/> Sepete Ekle</button>
  </div>
 </article>
}