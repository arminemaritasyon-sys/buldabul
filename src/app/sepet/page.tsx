"use client";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/store/cart";
import { products } from "@/data/mock";
import { money } from "@/lib/utils";
import { Minus, Plus, Trash2, ShoppingBag, ChevronRight, ShieldCheck } from "lucide-react";

export default function Cart() {
  const items = useCart((s) => s.items);
  const quantity = useCart((s) => s.quantity);
  const remove = useCart((s) => s.remove);
  const rows = items.map((item) => ({ item, product: products.find((p) => p.id === item.productId) })).filter((row) => row.product);
  const subtotal = rows.reduce((sum, row) => sum + row.product!.price * row.item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 500 ? 0 : 39.9;
  const total = subtotal + shipping;
  return <main className="mx-auto min-h-[65vh] max-w-[1120px] px-3 pb-10 pt-5 sm:px-5 sm:pt-8">
    <div className="mb-5 flex items-end justify-between gap-3"><div><p className="text-[11px] font-bold tracking-[.12em] text-[#E8751C]">ALIŞVERİŞİN</p><h1 className="mt-1 text-[25px] font-extrabold tracking-[-.6px] text-[#292929]">Sepetim <span className="text-base font-semibold text-[#999]">({rows.length} ürün)</span></h1></div><Link href="/" className="text-xs font-bold text-[#E8751C]">Alışverişe devam et</Link></div>
    {!rows.length ? <section className="flex min-h-[330px] flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-white px-5 text-center"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF2E8] text-[#E8751C]"><ShoppingBag size={27} strokeWidth={1.5}/></span><h2 className="mt-4 text-lg font-extrabold text-[#333]">Sepetinde henüz ürün yok</h2><p className="mt-1 max-w-[290px] text-sm leading-6 text-[#888]">Beğendiğin ürünleri sepetine ekleyerek alışverişini tamamlayabilirsin.</p><Link href="/" className="mt-5 rounded-lg bg-[#F27A1A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#E06A0D]">Ürünleri keşfet</Link></section> :
    <div className="grid items-start gap-4 lg:grid-cols-[1fr_330px] lg:gap-5">
      <section className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        <div className="border-b border-[#EEEEEE] px-4 py-3 text-xs font-bold text-[#555]">Sepetindeki ürünler</div>
        <div className="divide-y divide-[#EEEEEE]">
          {rows.map(({item,product}) => <article key={item.productId+item.variantId} className="flex gap-3 p-3.5 sm:gap-4 sm:p-4">
            <Link href={"/urun/"+product!.slug} className="relative h-[112px] w-[88px] shrink-0 overflow-hidden rounded-lg bg-[#F7F7F7] sm:h-[132px] sm:w-[108px]"><Image src={product!.image} alt={product!.title} fill sizes="110px" className="object-contain p-1"/></Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="text-[11px] font-semibold text-[#888]">{product!.merchantName}</p><Link href={"/urun/"+product!.slug} className="mt-1 line-clamp-2 text-[13px] font-semibold leading-5 text-[#333] sm:text-sm">{product!.title}</Link></div><button onClick={()=>remove(item.productId,item.variantId)} aria-label="Ürünü sepetten kaldır" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#999] transition hover:bg-[#FFF1E8] hover:text-[#D65F20]"><Trash2 size={16}/></button></div>
              <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-2"><div className="flex h-8 items-center overflow-hidden rounded-md border border-[#E5E5E5]"><button onClick={()=>quantity(item.productId,item.variantId,item.quantity-1)} aria-label="Adedi azalt" className="flex h-full w-8 items-center justify-center text-[#555] hover:bg-[#F6F6F6]"><Minus size={13}/></button><span className="min-w-8 text-center text-xs font-bold tabular-nums">{item.quantity}</span><button onClick={()=>quantity(item.productId,item.variantId,item.quantity+1)} aria-label="Adedi artır" className="flex h-full w-8 items-center justify-center text-[#555] hover:bg-[#F6F6F6]"><Plus size={13}/></button></div><b className="text-[16px] font-extrabold text-[#E8751C]">{money(product!.price*item.quantity)}</b></div>
            </div>
          </article>)}
        </div>
      </section>
      <aside className="rounded-xl border border-[#EAEAEA] bg-white p-4 sm:p-5 lg:sticky lg:top-36">
        <h2 className="text-base font-extrabold text-[#333]">Sipariş özeti</h2>
        <div className="mt-4 space-y-3 text-[13px]"><div className="flex justify-between text-[#777]"><span>Ürün toplamı</span><span className="font-semibold text-[#444]">{money(subtotal)}</span></div><div className="flex justify-between text-[#777]"><span>Kargo</span><span className={shipping===0?"font-semibold text-[#15945C]":"font-semibold text-[#444]"}>{shipping===0?"Ücretsiz":money(shipping)}</span></div></div>
        <div className="mt-4 flex items-center justify-between border-t border-[#EEEEEE] pt-4"><span className="text-sm font-bold text-[#333]">Toplam</span><b className="text-xl font-extrabold text-[#E8751C]">{money(total)}</b></div>
        {subtotal>0 && subtotal<500 && <p className="mt-3 rounded-md bg-[#FFF5EC] px-3 py-2 text-[11px] leading-4 text-[#A95B20]">Ücretsiz kargo için {(500-subtotal).toLocaleString("tr-TR",{style:"currency",currency:"TRY"})} daha ekle.</p>}
        <Link href="/odeme-yakinda" className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#F27A1A] py-3.5 text-sm font-extrabold text-white transition hover:bg-[#E06A0D] active:scale-[.99]">Sepeti Onayla <ChevronRight size={17}/></Link>
        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#888]"><ShieldCheck size={14} className="text-[#15945C]"/> Güvenli alışveriş deneyimi</div>
      </aside>
    </div>}
  </main>;
}
