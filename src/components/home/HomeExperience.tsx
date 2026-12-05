"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Bell, Heart, BadgeCheck, House, UserRound, ShoppingCart } from "lucide-react";
import type { Product, Category } from "@/types";

type StoreItem = { id: string; name: string; handle: string; avatar: string | null; category: string | null };
type Props = { stores: StoreItem[]; products: Product[]; categories: Category[]; unavailable: boolean };

const ORANGE = "#F27A1A";
const stories = [
  { handle: "@ayseylekombin", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&h=240&fit=crop&crop=faces" },
  { handle: "@melisabeauty", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=240&h=240&fit=crop&crop=faces" },
  { handle: "@tarzmeselesi", image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=240&h=240&fit=crop&crop=faces" },
  { handle: "@stilrehberi", image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=240&h=240&fit=crop&crop=faces" },
];

export function HomeExperience({ stores, products, categories, unavailable }: Props) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Tümü");
  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    return products.filter((p) => {
      const matchText = !q || [p.title, p.description, p.sellerName || "", p.sellerHandle || ""].some(v => v.toLocaleLowerCase("tr-TR").includes(q));
      const matchCategory = activeCategory === "Tümü" || p.category?.toLocaleLowerCase("tr-TR").includes(activeCategory.toLocaleLowerCase("tr-TR"));
      return matchText && matchCategory;
    });
  }, [products, query, activeCategory]);

  const categoriesExact = ["Tümü", "Giyim", "Kozmetik", "Aksesuar", "Ev & Dekor"];
  const shownProducts = filtered.slice(0, 2);

  return (
    <main className="min-h-screen bg-white pb-[76px] text-[#111111]">
      <div className="mx-auto w-full max-w-[393px] px-3">
        <header className="flex h-12 items-center justify-between">
          <Link href="/" aria-label="buldabul.com" className="flex items-baseline text-[#111111]">
            <span className="text-[25px] font-extrabold leading-none tracking-[-1.1px]">buldabul</span><span className="ml-[1px] text-[13px] font-semibold leading-none">.com</span>
          </Link>
          <div className="flex items-center gap-[18px] pr-1 text-[#111111]">
            <Link href="/bildirimler" aria-label="Bildirimler"><Bell size={22} strokeWidth={1.6}/></Link>
            <Link href="/favoriler" aria-label="Favoriler"><Heart size={23} strokeWidth={1.6}/></Link>
          </div>
        </header>

        <form onSubmit={e => e.preventDefault()} className="relative h-11">
          <Search size={19} strokeWidth={2} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#F27A1A]"/>
          <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Fenomen veya ürün ara..." className="h-11 w-full rounded-[12px] border-0 bg-[#F2F2F2] pl-10 pr-3 text-[13px] text-[#222] outline-none placeholder:text-[#888888]"/>
        </form>

        <nav aria-label="Kategoriler" className="flex h-9 items-center justify-between gap-2 overflow-hidden whitespace-nowrap">
          {categoriesExact.map(label=><button key={label} type="button" onClick={()=>setActiveCategory(label)} className={"shrink-0 text-[12px] "+(activeCategory===label?"font-bold text-[#F27A1A]":"font-medium text-[#222222]")}>{label}</button>)}
        </nav>

        <section aria-label="Fenomen hikayeleri" className="flex h-[112px] items-start justify-between pt-[7px]">
          {stories.map(story=><div key={story.handle} className="w-[88px] shrink-0 text-center">
            <div className="relative mx-auto h-[68px] w-[68px] rounded-full border-2 border-[#F27A1A] p-[2px]">
              <img src={story.image} alt={story.handle} className="h-full w-full rounded-full object-cover"/>
              <span className="absolute -bottom-[1px] -right-[2px] flex h-[19px] w-[19px] items-center justify-center rounded-full border-2 border-white bg-[#1DA1F2] text-[12px] font-black leading-none text-white">✓</span>
            </div>
            <div className="mt-[5px] truncate text-[9px] font-medium text-[#333333]">{story.handle}</div>
          </div>)}
        </section>

        <section className="relative flex h-[140px] overflow-hidden rounded-[16px] bg-[#F27A1A]">
          <div className="relative z-10 flex w-[62%] flex-col items-start justify-center pl-[15px]">
            <h1 className="max-w-[205px] text-[19px] font-extrabold leading-[1.12] text-white">Instagram Fenomenlerinin Seçtikleri</h1>
            <Link href="/fenomenler" className="mt-[10px] inline-flex h-[29px] items-center rounded-full bg-white px-[17px] text-[12px] font-bold text-black">Keşfet</Link>
          </div>
          <div className="absolute inset-y-0 right-0 w-[43%] overflow-hidden">
            <img src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=480&h=600&fit=crop&crop=faces" alt="Bej ceketli moda fenomeni" className="h-full w-full object-cover object-center"/>
          </div>
        </section>

        <section aria-label="Ürünler" className="pt-3">
          {unavailable ? <div className="py-8 text-center text-xs text-[#777]">Ürünler yüklenemedi.</div> : (
            <div className="grid grid-cols-2 gap-3">
              {shownProducts.map((product, index)=>(
                <article key={product.id} className="overflow-hidden rounded-[12px] border border-[#E5E5E5] bg-white">
                  <Link href={"/urun/"+product.slug} className="block">
                    <div className="relative h-[184px] bg-white">
                      <img src={product.image} alt={product.title} className="h-full w-full object-contain"/>
                      <div className="absolute left-[5px] top-[6px] flex flex-col items-start gap-[3px]">
                        <span className="rounded-[2px] bg-[#0BC15C] px-[5px] py-[3px] text-[8px] font-bold leading-none text-white">Kargo Bedava</span>
                        <span className="rounded-[2px] bg-[#F27A1A] px-[5px] py-[3px] text-[8px] font-bold leading-none text-white">Hızlı Teslimat</span>
                      </div>
                    </div>
                  </Link>
                  <div className="px-[8px] pb-[9px] pt-[2px]">
                    <div className="flex items-center gap-[3px]">
                      <BadgeCheck size={12} fill="#1DA1F2" color="white" strokeWidth={2.5}/>
                      <span className="truncate text-[9px] text-[#888888]">{product.sellerHandle ? "@"+product.sellerHandle : "fenomenadi"}</span>
                    </div>
                    <div className="mt-[4px] line-clamp-2 min-h-[30px] text-[10px] font-medium leading-[1.35] text-[#111111]">{product.title}</div>
                    <div className="mt-[4px] text-[13px] font-extrabold text-[#F27A1A]">₺{product.price.toLocaleString("tr-TR")}</div>
                  </div>
                </article>
              ))}
              {shownProducts.length===0 && <div className="col-span-2 py-8 text-center text-xs text-[#777]">Ürün bulunamadı.</div>}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
