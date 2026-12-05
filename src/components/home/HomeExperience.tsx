"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Bell, Heart, BadgeCheck, Star, Sparkles } from "lucide-react";
import { ProductGrid } from "@/components/product/ProductGrid";
import type { Product, Category } from "@/types";

type StoreItem = { id: string; name: string; handle: string; avatar: string | null; category: string | null };
type Props = { stores: StoreItem[]; products: Product[]; categories: Category[]; unavailable: boolean };

export function HomeExperience({ stores, products, categories, unavailable }: Props) {
  const [query, setQuery] = useState("");
  const [activeStore, setActiveStore] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [activeTab, setActiveTab] = useState("Tümü");
  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    return products.filter((p) => {
      const matchesQuery = !q || [p.title, p.description, p.sellerName || "", p.sellerHandle || ""].some((v) => v.toLocaleLowerCase("tr-TR").includes(q));
      const matchesStore = !activeStore || p.sellerHandle === activeStore;
      const matchesCategory = !activeCategory || p.category === activeCategory;
      return matchesQuery && matchesStore && matchesCategory;
    });
  }, [products, query, activeStore, activeCategory]);

  const tabs = [
    { label: "Tümü", slug: "" },
    ...categories.slice(0, 4).map(c => ({ label: c.name, slug: c.slug }))
  ];
  const clearFilters = () => { setQuery(""); setActiveStore(""); setActiveCategory(""); setActiveTab("Tümü"); };
  const hero = products[0];

  return (
    <div className="min-h-screen bg-white pb-24 md:pb-10">
      <div className="mx-auto w-full max-w-[1180px]">
        <header className="sticky top-0 z-40 border-b border-[#F0F0F0] bg-white/95 px-4 pt-3 pb-2 backdrop-blur-md sm:px-6 md:static md:px-5 md:pt-5">
          <div className="flex h-9 items-center justify-between">
            <Link href="/" aria-label="buldabul.com ana sayfa" className="flex items-baseline font-[Arial,sans-serif] text-[27px] font-black leading-none tracking-[-1.4px] text-[#222]">buldabul<span className="ml-0.5 text-[14px] font-semibold tracking-[-.3px] text-[#777]">.com</span></Link>
            <div className="flex items-center gap-4 text-[#333]">
              <Link href="/bildirimler" aria-label="Bildirimler" className="relative"><Bell size={21} strokeWidth={1.7}/></Link>
              <Link href="/favoriler" aria-label="Favorilerim"><Heart size={22} strokeWidth={1.7}/></Link>
            </div>
          </div>
          <form onSubmit={e=>{e.preventDefault();document.getElementById("mobile-products")?.scrollIntoView({behavior:"smooth"});}} className="relative mt-3">
            <Search size={19} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#F27A1A]"/>
            <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Fenomen veya ürün ara..." className="h-11 w-full rounded-xl border border-transparent bg-[#F3F3F3] pl-11 pr-4 text-[13px] text-[#222] outline-none placeholder:text-[#929292] focus:border-[#F27A1A] focus:bg-white"/>
          </form>
          <nav aria-label="Kategoriler" className="mt-3 -mx-4 flex h-9 items-center gap-6 overflow-x-auto px-4 text-[13px] font-semibold whitespace-nowrap scrollbar-hide sm:mx-0 sm:px-0">
            {tabs.map(tab=><button key={tab.label} onClick={()=>{setActiveTab(tab.label);setActiveCategory(tab.slug);setActiveStore("");}} className={"relative h-full shrink-0 transition-colors "+(activeTab===tab.label?"text-[#F27A1A]":"text-[#555]")}>{tab.label}{activeTab===tab.label&&<span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#F27A1A]"/>}</button>)}
          </nav>
        </header>

        <section className="px-4 pt-4 sm:px-6 md:px-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-[14px] font-extrabold text-[#252525]">Fenomenleri keşfet</h2><Link href="/fenomenler" className="text-[11px] font-semibold text-[#F27A1A]">Tümünü gör</Link></div>
          {stores.length ? <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-1 scrollbar-hide sm:mx-0 sm:px-0">
            {stores.slice(0,12).map(store=><button key={store.id} onClick={()=>{setActiveStore(activeStore===store.handle?"":store.handle);setActiveCategory("");setActiveTab("Tümü");document.getElementById("mobile-products")?.scrollIntoView({behavior:"smooth"});}} className="w-[72px] shrink-0 text-center">
              <span className={"mx-auto flex h-[68px] w-[68px] items-center justify-center rounded-full p-[2.5px] "+(activeStore===store.handle?"bg-[#F27A1A]":"bg-[#F27A1A]")}><span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-[2px] border-white bg-[#F5F5F5]">{store.avatar?<img src={store.avatar} alt={store.name} className="h-full w-full object-cover"/>:<span className="text-xl font-bold text-[#888]">{store.name.slice(0,1)}</span>}</span></span>
              <span className="mt-1.5 block truncate text-[10px] font-semibold text-[#444]">@{store.handle}</span>
            </button>)}
          </div> : <p className="py-4 text-center text-xs text-[#999]">Henüz fenomen mağazası bulunmuyor.</p>}
        </section>

        <section className="px-4 pt-4 sm:px-6 md:px-5">
          <div className="relative flex min-h-[174px] overflow-hidden rounded-2xl bg-[#F27A1A] sm:min-h-[210px]">
            <div className="relative z-10 flex w-[64%] flex-col items-start justify-center px-4 py-5 sm:px-8">
              <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-1 text-[9px] font-bold tracking-[.08em] text-white"><Sparkles size={11}/> BULDABUL SEÇKİSİ</span>
              <h1 className="max-w-[250px] text-[21px] font-black leading-[1.08] tracking-[-.6px] text-white sm:max-w-[380px] sm:text-[32px]">Instagram Fenomenlerinin Seçtikleri</h1>
              <Link href="/fenomenler" className="mt-3 inline-flex h-8 items-center rounded-full bg-white px-4 text-[11px] font-bold text-[#252525] transition active:scale-95">Keşfet</Link>
            </div>
            <div className="absolute inset-y-0 right-0 flex w-[42%] items-center justify-center overflow-hidden">
              <span className="absolute right-3 top-5 text-3xl text-white/45">✦</span><span className="absolute bottom-5 right-12 text-xl text-white/35">✧</span>
              {hero ? <Link href={"/urun/"+hero.slug} className="relative flex h-full w-full items-center justify-center"><img src={hero.image} alt={hero.title} className="h-[88%] w-full object-contain drop-shadow-[0_8px_14px_rgba(70,30,0,.2)]"/></Link> : <div className="mr-3 flex h-24 w-24 items-center justify-center rounded-full border border-white/35 bg-white/15 text-4xl font-black text-white">b</div>}
            </div>
          </div>
        </section>

        <section id="mobile-products" className="scroll-mt-[150px] px-4 pt-5 sm:px-6 md:px-5">
          <div className="mb-3 flex items-center justify-between">
            <div><h2 className="text-[15px] font-extrabold text-[#222]">{activeStore?("@"+activeStore+" seçtikleri"):activeCategory?(categories.find(c=>c.slug===activeCategory)?.name||"Kategori ürünleri"):"Fenomenlerin seçtikleri"}</h2><p className="mt-0.5 text-[10px] text-[#888]">{filtered.length} ürün</p></div>
            {(query||activeStore||activeCategory)&&<button onClick={clearFilters} className="text-[11px] font-semibold text-[#F27A1A]">Temizle</button>}
          </div>
          {unavailable ? <div className="rounded-xl border border-[#EAEAEA] py-12 text-center text-sm text-[#777]">Ürünler şu anda yüklenemiyor.</div> : filtered.length ? <ProductGrid items={filtered}/> : <div className="rounded-xl border border-[#EAEAEA] py-12 text-center"><p className="text-sm font-semibold text-[#555]">Aramana uygun ürün bulunamadı.</p><button onClick={clearFilters} className="mt-2 text-xs font-bold text-[#F27A1A]">Filtreleri temizle</button></div>}
        </section>
      </div>
    </div>
  );
}
