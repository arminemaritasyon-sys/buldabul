"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Search, Heart, ShoppingCart, UserRound, Menu, X, ChevronRight, Headphones, Home } from "lucide-react";
import { categories } from "@/data/mock";
import { useCart } from "@/store/cart";

export function Header() {
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  if (pathname === "/" || pathname.startsWith("/kesfet")) return null;
  const accountArea = ["/hesabim", "/siparislerim", "/favoriler", "/satis-yap", "/adreslerim", "/ayarlar"].some((p) => pathname === p || pathname.startsWith(p + "/")) || pathname.startsWith("/siparis/");
  const hideDiscoveryChrome = accountArea || pathname.startsWith("/magaza/") || pathname.startsWith("/satici/") || pathname.startsWith("/fenomenler") || pathname.startsWith("/urun/") || pathname.startsWith("/sepet") || pathname.startsWith("/kesfet");
  const close = () => setMenuOpen(false);
  return <>
    {!hideDiscoveryChrome && <div className="hidden border-b border-[#F0F0F0] bg-[#FAFAFA] sm:block"><div className="mx-auto flex h-8 max-w-[1280px] items-center justify-end gap-5 px-5 text-[10px] text-[#666]"><Link href="/satis-yap" className="hover:text-[#F27A1A]">Fenomen Mağazası Aç</Link><Link href="/hesabim/kuponlar" className="hover:text-[#F27A1A]">İndirim Kuponlarım</Link><Link href="/siparislerim" className="hover:text-[#F27A1A]">Sipariş Takibi</Link><Link href="/yardim" className="hover:text-[#F27A1A]">Yardım & Destek</Link></div></div>}
    <header className="sticky top-0 z-40 border-b border-[#EEEEEE] bg-white">
      <div className="mx-auto flex h-[54px] max-w-[1280px] items-center gap-2 pl-0 pr-3 sm:h-[62px] sm:pl-0 sm:pr-5">
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="Menüyü aç" className="flex h-10 w-7 shrink-0 items-center justify-start text-[#333] transition active:scale-95"><Menu size={25} strokeWidth={1.9}/></button>
        <Link href="/" className="shrink-0 font-[Arial,sans-serif] text-[25px] font-medium leading-none tracking-[-1.1px] text-[#252525] sm:text-[27px]"><span className="text-[#252525]">bulda</span><span className="font-bold text-[#F27A1A]">bul</span><span className="text-[#777]">.com</span></Link>
        {!hideDiscoveryChrome && <form action="/ara" className="relative mx-2 hidden max-w-[620px] flex-1 md:block">
          <input name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Fenomen adı, Instagram butiği veya ürün ara..." className="h-11 w-full rounded-lg border border-transparent bg-[#F5F5F5] pl-4 pr-12 text-sm outline-none transition focus:border-[#F27A1A] focus:bg-white" />
          <button aria-label="Ara" className="absolute right-4 top-[11px] text-[#F27A1A]"><Search size={19}/></button>
        </form>}
        <nav className="ml-auto flex items-center gap-4 sm:gap-5">
          <Link href="/favoriler" aria-label="Favorilerim" className="hidden text-[#333] transition hover:text-brand sm:block"><Heart size={21} strokeWidth={1.8}/></Link>
          <Link href="/hesabim" aria-label="Hesabım" className="hidden text-[#333] transition hover:text-brand sm:block"><UserRound size={21} strokeWidth={1.8}/></Link>
          <button type="button" onClick={() => window.dispatchEvent(new Event("buldabul:open-cart"))} aria-label="Sepetim" className="relative text-[#333] transition hover:text-brand"><ShoppingCart size={23} strokeWidth={1.8}/>{count > 0 && <b className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#F27A1A] px-1 text-[10px] text-white">{count}</b>}</button>
        </nav>
      </div>
      {!hideDiscoveryChrome && <form action="/ara" className="relative px-3 pb-2.5 md:hidden">
        <input name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Fenomen adı, butik veya ürün ara..." className="h-[42px] w-full rounded-lg border border-[#EDEDED] bg-[#F7F7F7] pl-3.5 pr-10 text-[14px] outline-none transition placeholder:text-[#888] focus:border-[#F27A1A] focus:bg-white" />
        <button aria-label="Ara" className="absolute right-6 top-[10px] text-[#F27A1A]"><Search size={19}/></button>
      </form>}
      {!hideDiscoveryChrome && <nav className="mx-auto flex h-[40px] max-w-[1280px] items-center gap-5 overflow-x-auto border-t border-[#F4F4F4] px-3 text-[13px] font-semibold md:h-[42px] md:gap-7 md:border-0 md:px-5 md:text-sm scrollbar-hide">
        {categories.map((c) => <Link key={c.id} href={"/kategori/" + c.slug} className="shrink-0 text-[#444] transition-colors hover:text-brand">{c.name}</Link>)}
        <Link href="/kategori/flas-urunler" className="shrink-0 text-[#E86E17]">Flaş Ürünler</Link>
        <Link href="/fenomenler" className="shrink-0 text-[#444] transition-colors hover:text-brand">Fenomenler</Link>
      </nav>}
    </header>
    {menuOpen && <div className="fixed inset-0 z-[70]">
      <button aria-label="Menüyü kapat" onClick={close} className="absolute inset-0 bg-black/40"/>
      <aside role="dialog" aria-modal="true" aria-label="Ana menü" className="absolute inset-y-0 left-0 flex w-[min(86vw,360px)] max-w-[360px] flex-col bg-white shadow-2xl animate-[drawer-in_.22s_ease-out]">
        <div className="flex h-[62px] items-center justify-between border-b border-[#EEEEEE] px-5">
          <Link href="/" onClick={close} className="font-[Arial,sans-serif] text-[25px] font-medium tracking-[-1.1px] text-[#252525]"><span className="text-[#252525]">bulda</span><span className="font-bold text-[#F27A1A]">bul</span><span className="text-[#777]">.com</span></Link>
          <button onClick={close} aria-label="Kapat" className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F5] text-[#444]"><X size={19}/></button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <Link href="/" onClick={close} className="mb-2 flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-[#333] hover:bg-[#F7F7F7]"><Home size={18}/> Ana sayfa</Link>
          <Link href="/fenomenler" onClick={close} className="mb-2 flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-[#333] hover:bg-[#F7F7F7]"><UserRound size={18}/> Fenomenleri keşfet</Link>
          <Link href="/favoriler" onClick={close} className="mb-2 flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-[#333] hover:bg-[#F7F7F7]"><Heart size={18}/> Favorilerim</Link>
          <button type="button" onClick={()=>{close();window.dispatchEvent(new Event("buldabul:open-cart"));}} className="mb-4 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold text-[#333] hover:bg-[#F7F7F7]"><ShoppingCart size={18}/> Sepetim</button>
          <div className="mb-2 border-t border-[#EEEEEE] pt-4 text-[11px] font-bold tracking-[.12em] text-[#999]">KATEGORİLER</div>
          {categories.map((c) => <Link key={c.id} href={"/kategori/" + c.slug} onClick={close} className="flex items-center justify-between border-b border-[#F3F3F3] px-3 py-3 text-[14px] font-medium text-[#444] hover:text-[#E8751C]">{c.name}<ChevronRight size={16} className="text-[#AAA]"/></Link>)}
        </div>
        <div className="border-t border-[#EEEEEE] p-4">
          <Link href="/yardim" onClick={close} className="flex items-center gap-3 px-3 py-2 text-xs font-medium text-[#777]"><Headphones size={16}/> Yardım ve destek</Link>
        </div>
      </aside>
    </div>}
  </>;
}
