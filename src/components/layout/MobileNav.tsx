"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { House, Compass, Heart, ShoppingCart, UserRound } from "lucide-react";
import { useCart } from "@/store/cart";

const links = [
  { Icon: House, label: "Ana Sayfa", href: "/" },
  { Icon: Compass, label: "Keşfet", href: "/kesfet" },
  { Icon: Heart, label: "Favoriler", href: "/favoriler" },
  { Icon: ShoppingCart, label: "Sepetim", href: "/sepet" },
  { Icon: UserRound, label: "Hesabım", href: "/hesabim" }
];

export function MobileNav() {
  const pathname = usePathname();
  const explore = pathname.startsWith("/kesfet");
  const [feedScrolling,setFeedScrolling]=useState(false);
  useEffect(()=>{const handler=(event:Event)=>setFeedScrolling(Boolean((event as CustomEvent<boolean>).detail));window.addEventListener("buldabul:feed-scroll",handler);return()=>window.removeEventListener("buldabul:feed-scroll",handler);},[]);
  const count = useCart((s) => s.items.reduce((a, b) => a + b.quantity, 0));
  return <nav aria-label="Alt menü" className={"fixed inset-x-0 bottom-0 z-[70] border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-xl transition-transform duration-200 md:hidden " + (explore ? "border-white/10 bg-black/45 text-white" : "border-[#EEEEEE] bg-white/96 text-[#333]") + (explore && feedScrolling ? " translate-y-full" : " translate-y-0")}>
    <div className="grid h-[56px] grid-cols-5">
      {links.map(({ Icon, label, href }) => {
        const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={"relative flex min-w-0 flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#F27A1A] " + (active ? "font-bold text-[#F27A1A]" : explore ? "font-medium text-white/80" : "font-medium text-[#858585]")}>
          <span className="relative flex h-6 items-center justify-center">
            <Icon size={22} strokeWidth={active ? 2.4 : 1.8} className={active ? "fill-current/10" : ""}/>
            {href === "/sepet" && count > 0 && <b key={count} className="absolute -right-3 -top-1 flex h-[17px] min-w-[17px] animate-pulse items-center justify-center rounded-full bg-[#F27A1A] px-1 text-[9px] font-bold text-white">{count}</b>}
          </span>
          <span className="text-[10px] leading-none">{label}</span>
        </button> : <Link key={href} href={href} aria-current={active ? "page" : undefined} className={"relative flex min-w-0 flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#F27A1A] " + (active ? "font-bold text-[#F27A1A]" : explore ? "font-medium text-white/80" : "font-medium text-[#858585]")}>
          <span className="relative flex h-6 items-center justify-center"><Icon size={22} strokeWidth={active ? 2.4 : 1.8}/></span><span className="text-[10px] leading-none">{label}</span>{active && <i className="absolute top-0 h-[2px] w-6 rounded-b-full bg-[#F27A1A]"/>}
        </Link>};
      })}
    </div>
  </nav>;
}
