"use client";
import Link from "next/link";
import { useState } from "react";
import { Search, Heart, ShoppingBag, UserRound, ChevronDown } from "lucide-react";
import { categories } from "@/data/mock";
import { useCart } from "@/store/cart";

export function Header() {
  const [q, setQ] = useState("");
  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  return <header className="sticky top-0 z-40 border-b border-[#EEEEEE] bg-white/95 backdrop-blur-md">
    <div className="hidden h-8 border-b border-[#F3F3F3] md:block">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-end gap-6 px-5 text-[11px] text-[#777]">
        <Link href="/satis-yap" className="transition hover:text-brand">Fenomen olarak satış yap</Link><Link href="/yardim" className="transition hover:text-brand">Yardım & Destek</Link>
      </div>
    </div>
    <div className="mx-auto flex h-[50px] max-w-[1280px] items-center gap-3 px-3 sm:h-[58px] md:h-[70px] md:px-5">
      <Link href="/" className="shrink-0 text-[23px] font-extrabold tracking-[-1.2px] text-[#F27A1A] sm:text-[25px] md:text-[28px]">buldabul<span className="text-[#292929]">.</span></Link>
      <form action="/ara" className="relative mx-1 hidden max-w-[620px] flex-1 md:block">
        <input name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Aradığın ürün, kategori veya markayı yaz" className="h-11 w-full rounded-lg border border-transparent bg-[#F5F5F5] pl-4 pr-12 text-sm outline-none transition focus:border-[#F27A1A] focus:bg-white" />
        <button aria-label="Ara" className="absolute right-4 top-[11px] text-[#F27A1A]"><Search size={19}/></button>
      </form>
      <nav className="ml-auto flex items-center gap-4 md:gap-6">
        <Link href="/favoriler" aria-label="Favorilerim" className="hidden items-center gap-1.5 text-xs font-medium text-[#444] transition hover:text-brand sm:flex"><Heart size={19} strokeWidth={1.8}/><span className="hidden lg:inline">Favorilerim</span></Link>
        <Link href="/giris" aria-label="Hesabım" className="hidden items-center gap-1.5 text-xs font-medium text-[#444] transition hover:text-brand sm:flex"><UserRound size={19} strokeWidth={1.8}/><span className="hidden lg:inline">Hesabım</span></Link>
        <Link href="/sepet" aria-label="Sepetim" className="relative flex items-center gap-1.5 text-xs font-medium text-[#444] transition hover:text-brand"><ShoppingBag size={20} strokeWidth={1.8}/><span className="hidden lg:inline">Sepetim</span>{count > 0 && <b className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#F27A1A] px-1 text-[10px] text-white">{count}</b>}</Link>
      </nav>
    </div>
    <form action="/ara" className="relative px-3 pb-2.5 md:hidden">
      <input name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ürün, marka veya fenomen ara" className="h-[40px] w-full rounded-lg border border-[#EDEDED] bg-[#F7F7F7] pl-3.5 pr-10 text-[13px] outline-none transition placeholder:text-[#888] focus:border-[#F27A1A] focus:bg-white" />
      <button aria-label="Ara" className="absolute right-6 top-[10px] text-[#F27A1A]"><Search size={19}/></button>
    </form>
    <nav className="mx-auto flex h-[38px] max-w-[1280px] items-center gap-5 overflow-x-auto border-t border-[#F4F4F4] px-3 text-[12px] font-semibold md:h-[42px] md:gap-7 md:border-0 md:px-5 md:text-[13px] scrollbar-hide">
      {categories.map((c) => <Link key={c.id} href={"/kategori/" + c.slug} className="shrink-0 text-[#444] transition-colors hover:text-brand">{c.name}</Link>)}
      <Link href="/kategori/flas-urunler" className="flex shrink-0 items-center gap-1 text-[#E86E17]">Flaş Ürünler <span className="rounded bg-[#FFF0E5] px-1 py-0.5 text-[9px] font-bold">YENİ</span></Link>
      <Link href="/fenomenler" className="shrink-0 text-[#444] transition-colors hover:text-brand">Fenomenler</Link>
    </nav>
  </header>;
}
