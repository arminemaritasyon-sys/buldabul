"use client";
import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { money } from "@/lib/utils";
import { useCart } from "@/store/cart";

export function AddToCart({ productId, variantId, price }: { productId: string; variantId: string; price: number }) {
  const add = useCart((s) => s.add);
  const [quantity, setQuantity] = useState(1);
  const [done, setDone] = useState(false);
  const addItem = () => { add({ productId, variantId, quantity }); setDone(true); window.dispatchEvent(new Event("buldabul:open-cart")); };
  return <div className="mt-5 pb-[142px] md:pb-0">
    <div className="mb-4 flex items-center gap-3">
      <b className="text-xs text-[#444]">Adet</b>
      <div className="flex h-9 items-center overflow-hidden rounded-md border border-[#E7E7E7] bg-white">
        <button type="button" aria-label="Adedi azalt" onClick={() => { setQuantity((v) => Math.max(1, v - 1)); setDone(false); }} className="flex h-full w-9 items-center justify-center text-[#555] transition hover:bg-[#F7F7F7]"><Minus size={14}/></button>
        <span className="min-w-8 text-center text-xs font-bold tabular-nums">{quantity}</span>
        <button type="button" aria-label="Adedi artır" onClick={() => { setQuantity((v) => Math.min(10, v + 1)); setDone(false); }} className="flex h-full w-9 items-center justify-center text-[#555] transition hover:bg-[#F7F7F7]"><Plus size={14}/></button>
      </div>
    </div>
    <button type="button" onClick={addItem} className={"flex w-full items-center justify-center gap-2 rounded-md py-3.5 text-sm font-bold text-white transition duration-200 active:scale-[.99] " + (done ? "bg-[#17865A]" : "bg-[#F27A1A] hover:bg-[#E06A0D]")}>{done ? <Check size={17}/> : <ShoppingBag size={17}/>} {done ? "Sepete eklendi" : "Sepete Ekle"}</button>
    <div className="fixed inset-x-0 bottom-[calc(58px_+_env(safe-area-inset-bottom))] z-[80] flex min-h-[72px] items-center gap-3 border-t border-[#E5E5E5] bg-white px-3 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,.10)] md:hidden">
      <div className="min-w-0 flex-1"><span className="block text-[10px] font-medium text-[#888]">Toplam fiyat</span><b className="block text-[18px] font-extrabold leading-6 text-[#E8751C]">{money(price * quantity)}</b></div>
      <button type="button" onClick={addItem} className="flex h-[48px] min-w-[52%] items-center justify-center gap-2 rounded-lg bg-[#F27A1A] px-4 text-[15px] font-extrabold text-white active:scale-[.99]">{done ? <Check size={18}/> : <ShoppingBag size={18}/>} {done ? "Sepete eklendi" : "Sepete Ekle"}</button>
    </div>
    {done && <p role="status" className="mt-2 text-center text-[11px] font-medium text-[#17865A]">Ürün sepetine eklendi.</p>}
  </div>;
}
