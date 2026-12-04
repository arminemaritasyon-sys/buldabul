"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Compass, Heart, ShoppingCart, UserRound } from "lucide-react";
import { useCart } from "@/store/cart";

const links = [
  { Icon: House, label: "Anasayfa", href: "/" },
  { Icon: Compass, label: "Keşfet", href: "/kategori/kadin" },
  { Icon: Heart, label: "Favoriler", href: "/favoriler" },
  { Icon: ShoppingCart, label: "Sepetim", href: "/sepet" },
  { Icon: UserRound, label: "Hesabım", href: "/giris" }
];

export function MobileNav() {
  const pathname = usePathname();
  const count = useCart((s) => s.items.reduce((a, b) => a + b.quantity, 0));
  return <nav aria-label="Alt menü" className="fixed inset-x-0 bottom-0 z-50 border-t border-[#EEEEEE] bg-white/96 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
    <div className="grid h-[58px] grid-cols-5">
      {links.map(({ Icon, label, href }) => {
        const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={"relative flex flex-col items-center justify-center gap-1 text-[9px] transition-colors " + (active ? "font-semibold text-[#E8751C]" : "font-medium text-[#858585]")}>
          <Icon size={22} strokeWidth={active ? 2 : 1.65} />
          <span>{label}</span>
          {href === "/sepet" && count > 0 && <b className="absolute right-[calc(50%-20px)] top-[4px] flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F27A1A] px-1 text-[9px] text-white">{count}</b>}
          {active && <i className="absolute top-0 h-[2px] w-6 rounded-b-full bg-[#E8751C]"/>}
        </Link>;
      })}
    </div>
  </nav>;
}
