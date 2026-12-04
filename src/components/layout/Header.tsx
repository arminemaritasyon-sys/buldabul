"use client";
import Link from"next/link";
import{useState}from"react";
import{Search,Heart,ShoppingBag,UserRound,Menu,X}from"lucide-react";
import{categories}from"@/data/mock";
import{useCart}from"@/store/cart";
export function Header(){
 const[q,setQ]=useState("");const[open,setOpen]=useState(false);const count=useCart(s=>s.items.reduce((n,i)=>n+i.quantity,0));
 return <header className="sticky top-0 z-40 border-b border-[#EAEAEA] bg-white">
  <div className="hidden md:flex h-8 max-w-[1280px] mx-auto items-center justify-end gap-6 px-5 text-xs text-[#777]"><Link href="/satis-yap">Fenomen olarak satış yap</Link><Link href="/yardim">Yardım</Link></div>
  <div className="mx-auto flex h-[66px] max-w-[1280px] items-center gap-3 px-3 md:px-5">
   <button className="md:hidden text-[#444]" onClick={()=>setOpen(!open)} aria-label={open?"Menüyü kapat":"Menüyü aç"}>{open?<X size={22}/>:<Menu size={22}/>}</button>
   <Link href="/" className="shrink-0 text-[25px] font-extrabold tracking-tight text-[#F27A1A] md:text-[28px]">buldabul<span className="text-[#333]">.</span></Link>
   <form action="/ara" className="relative mx-3 hidden max-w-[620px] flex-1 md:block"><input name="q" value={q} onChange={e=>setQ(e.target.value)} placeholder="Aradığın ürün, kategori veya markayı yaz" className="w-full rounded-full border border-[#E8E8E8] bg-[#F7F7F7] py-3 pl-5 pr-12 text-sm outline-none transition focus:border-[#F27A1A] focus:bg-white"/><button aria-label="Ara" className="absolute right-4 top-3 text-[#F27A1A]"><Search size={20}/></button></form>
   <nav className="ml-auto flex items-center gap-3 md:gap-5">
    <Link href="/favoriler" aria-label="Favorilerim" className="hidden flex-col items-center gap-1 text-[#555] sm:flex"><Heart size={21} strokeWidth={1.7}/><span className="text-[11px]">Favorilerim</span></Link>
    <Link href="/giris" aria-label="Hesabım" className="hidden flex-col items-center gap-1 text-[#555] sm:flex"><UserRound size={21} strokeWidth={1.7}/><span className="text-[11px]">Hesabım</span></Link>
    <Link href="/sepet" aria-label="Sepetim" className="relative flex flex-col items-center gap-1 text-[#555]"><ShoppingBag size={21} strokeWidth={1.7}/><span className="hidden text-[11px] sm:block">Sepetim</span>{count>0&&<b className="absolute -right-2 -top-2 rounded-full bg-[#F27A1A] px-1.5 py-0.5 text-[10px] text-white">{count}</b>}</Link>
   </nav>
  </div>
  <form action="/ara" className="relative px-3 pb-3 md:hidden"><input name="q" value={q} onChange={e=>setQ(e.target.value)} placeholder="Aradığın ürün, kategori veya markayı yaz" className="w-full rounded-full border border-[#E8E8E8] bg-[#F7F7F7] py-3 pl-4 pr-11 text-sm outline-none focus:border-[#F27A1A]"/><button aria-label="Ara" className="absolute right-6 top-3 text-[#F27A1A]"><Search size={19}/></button></form>
  <nav className="hidden h-10 max-w-[1280px] mx-auto items-center gap-6 overflow-x-auto px-5 text-sm font-semibold md:flex">{categories.map(c=><Link key={c.id} href={"/kategori/"+c.slug} className="shrink-0 text-[#444] hover:text-[#F27A1A]">{c.name}</Link>)}<Link className="shrink-0 text-[#F27A1A]" href="/fenomenler">Fenomenler</Link></nav>
  <nav className="flex h-10 items-center gap-5 overflow-x-auto border-t border-[#F0F0F0] px-3 text-xs font-semibold md:hidden">{categories.map(c=><Link key={c.id} href={"/kategori/"+c.slug} className="shrink-0 text-[#555]">{c.name}</Link>)}<Link href="/fenomenler" className="shrink-0 text-[#F27A1A]">Fenomenler</Link></nav>
  {open&&<div className="absolute inset-x-0 top-full grid gap-4 border-t border-[#EEE] bg-white p-5 shadow-lg md:hidden">{categories.map(c=><Link onClick={()=>setOpen(false)} key={c.id} href={"/kategori/"+c.slug}>{c.name}</Link>)}<Link href="/giris">Hesabım</Link><Link href="/satis-yap">Satıcı ol</Link></div>}
 </header>
}