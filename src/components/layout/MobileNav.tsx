"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Grid2X2, Heart, ShoppingCart, UserRound } from "lucide-react";
import { useCart } from "@/store/cart";

const links = [
  { Icon: Home, label: "Anasayfa", href: "/" },
  { Icon: Grid2X2, label: "Kategoriler", href: "/kategori/kadin" },
  { Icon: Heart, label: "Favoriler", href: "/favoriler" },
  { Icon: ShoppingCart, label: "Sepetim", href: "/sepet" },
  { Icon: UserRound, label: "Hesabım", href: "/giris" }
];

export function MobileNav() {
  const pathname = usePathname();
  const count = useCart((s) => s.items.reduce((a, b) => a + b.quantity, 0));
  return <nav aria-label="Alt menü" className="fixed inset-x-0 bottom-0 z-50 border-t border-[#EAEAEA] bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-3px_14px_rgba(0,0,0,.035)] backdrop-blur-md md:hidden">
    <div className="grid h-[58px] grid-cols-5">
      {links.map(({ Icon, label, href }) => {
        const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={"relative flex flex-col items-center justify-center gap-1 text-[10px] transition-colors " + (active ? "font-bold text-[#E8751C]" : "font-medium text-[#777]")}>
          <Icon size={20} strokeWidth={active ? 2.2 : 1.7}/>
          <span>{label}</span>
          {href === "/sepet" && count > 0 && <b className="absolute right-[calc(50%-19px)] top-[5px] flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F27A1A] px-1 text-[9px] text-white">{count}</b>}
          {active && <i className="absolute top-0 h-[2px] w-7 rounded-b-full bg-[#F27A1A]"/>}
        </Link>;
      })}
    </div>
  </nav>;
}
