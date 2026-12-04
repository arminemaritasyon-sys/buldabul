"use client";
import Link from"next/link";
import{Home,Grid2X2,Heart,ShoppingBag,UserRound}from"lucide-react";
import{useCart}from"@/store/cart";
export function MobileNav(){
 const n=useCart(s=>s.items.reduce((a,b)=>a+b.quantity,0));
 const links=[[Home,"Anasayfa","/"],[Grid2X2,"Kategoriler","/kategori/kadin"],[Heart,"Favorilerim","/favoriler"],[ShoppingBag,"Sepetim","/sepet"],[UserRound,"Hesabım","/giris"]]as const;
 return <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#EAEAEA] bg-white pb-[env(safe-area-inset-bottom)] md:hidden"><div className="grid h-[62px] grid-cols-5">{links.map(([Icon,label,href],i)=><Link key={href} href={href} className={"relative flex flex-col items-center justify-center gap-1 text-[11px] "+(i===0?"font-bold text-[#F27A1A]":"text-[#888]")}><Icon size={21} strokeWidth={1.8}/>{label}{i===3&&n>0&&<b className="absolute right-5 top-1 rounded-full bg-[#F27A1A] px-1.5 py-0.5 text-[9px] text-white">{n}</b>}</Link>)}</div></nav>
}