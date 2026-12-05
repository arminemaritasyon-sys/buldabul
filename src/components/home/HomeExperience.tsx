"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Store, ArrowRight, ChevronRight, Sparkles, Heart, ShoppingBag, BadgeCheck, SlidersHorizontal } from "lucide-react";
import { ProductGrid } from "@/components/product/ProductGrid";
import type { Product, Category } from "@/types";

type StoreItem = { id: string; name: string; handle: string; avatar: string | null; category: string | null };
type Props = { stores: StoreItem[]; products: Product[]; categories: Category[]; unavailable: boolean };

const money = (value: number) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(value);

export function HomeExperience({ stores, products, categories, unavailable }: Props) {
  const [query, setQuery] = useState("");
  const [activeStore, setActiveStore] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [sort, setSort] = useState("featured");

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    let result = products.filter((p) => {
      const matchesQuery = !q || [p.title, p.description, p.sellerName || "", p.sellerHandle || ""].some((v) => v.toLocaleLowerCase("tr-TR").includes(q));
      const matchesStore = !activeStore || p.sellerHandle === activeStore;
      const matchesCategory = !activeCategory || p.category === activeCategory;
      return matchesQuery && matchesStore && matchesCategory;
    });
    if (sort === "price-asc") result = [...result].sort((a,b) => a.price-b.price);
    if (sort === "price-desc") result = [...result].sort((a,b) => b.price-a.price);
    if (sort === "rating") result = [...result].sort((a,b) => b.rating-a.rating);
    return result;
  }, [products, query, activeStore, activeCategory, sort]);

  const deals = products.filter((p) => p.oldPrice && p.oldPrice > p.price);
  const featured = stores.slice(0, 3);
  const hero = products[0];

  const clearFilters = () => { setQuery(""); setActiveStore(""); setActiveCategory(""); setSort("featured"); };

  return (
    <div className="min-h-[60vh] bg-[#FAFAFA] pb-10">
      <div className="mx-auto max-w-[1320px] space-y-4 px-3 pt-3 sm:space-y-5 sm:px-5 sm:pt-5">
        <div className="flex items-center justify-between gap-3 rounded-md border border-[#EAEAEA] bg-white px-3 py-2.5 text-[11px] sm:px-4">
          <span className="font-semibold text-[#555]">Sosyal medyada keşfet, Buldabul’da alışveriş yap.</span>
          <div className="hidden items-center gap-5 text-[#666] sm:flex">
            <Link href="/satis-yap" className="hover:text-[#F27A1A]">Fenomen Mağazası Aç</Link>
            <Link href="/hesabim/kuponlar" className="hover:text-[#F27A1A]">İndirim Kuponlarım</Link>
            <Link href="/siparislerim" className="hover:text-[#F27A1A]">Sipariş Takibi</Link>
            <Link href="/yardim" className="hover:text-[#F27A1A]">Yardım & Destek</Link>
          </div>
        </div>

        <section className="grid gap-3 lg:grid-cols-[1.65fr_.85fr]">
          <div className="relative isolate flex min-h-[220px] overflow-hidden rounded-md border border-[#F0D9C7] bg-[#FFF3E9] sm:min-h-[300px]">
            <div className="relative z-10 flex w-[65%] flex-col justify-center px-4 py-6 sm:w-[58%] sm:px-9">
              <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[9px] font-extrabold tracking-[.1em] text-[#D66A20] sm:text-[10px]"><Sparkles size={12}/> FENOMENLERİN SEÇKİSİ</span>
              <h1 className="max-w-[480px] text-[25px] font-extrabold leading-[1.08] tracking-[-.8px] text-[#292929] sm:text-[39px]">Instagram’da gördüğün ürünler, şimdi tek yerde.</h1>
              <p className="mt-2 max-w-[370px] text-[11px] leading-5 text-[#6D625B] sm:mt-3 sm:text-sm sm:leading-6">Favori mağazalarını keşfet, fenomenlerin seçtiklerini incele, güvenle alışveriş yap.</p>
              <Link href="#urun-vitrini" className="mt-4 inline-flex h-9 w-fit items-center gap-2 rounded bg-[#F27A1A] px-4 text-[11px] font-bold text-white transition hover:bg-[#DF6A11] sm:mt-5 sm:h-11 sm:px-5 sm:text-xs">Ürünleri keşfet <ArrowRight size={15}/></Link>
            </div>
            <div className="absolute inset-y-0 right-0 flex w-[39%] items-center justify-center bg-[#F8E3D2] sm:w-[42%]">
              {hero ? <Link href={"/urun/"+hero.slug} className="relative flex h-full w-full items-center justify-center p-3 sm:p-6"><img src={hero.image} alt={hero.title} className="h-[82%] w-full object-contain drop-shadow-[0_12px_18px_rgba(70,45,25,.12)]"/><span className="absolute bottom-3 left-2 right-2 rounded bg-white/95 px-2 py-2 shadow-sm sm:bottom-5 sm:left-5 sm:right-5 sm:px-3"><span className="block truncate text-[9px] font-semibold text-[#555] sm:text-xs">{hero.title}</span><b className="mt-0.5 block text-xs text-[#D96719] sm:text-sm">{money(hero.price)}</b></span></Link> : <Store size={56} strokeWidth={1.1} className="text-[#D89A6D]"/>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <Link href="/fenomenler" className="flex min-h-[104px] items-center justify-between rounded-md border border-[#E8E8E8] bg-white px-3 py-3 transition hover:border-[#F0B98F] sm:px-5"><div><span className="text-[9px] font-bold tracking-[.12em] text-[#D66A20]">FENOMENLER</span><h2 className="mt-1 text-[13px] font-extrabold text-[#292929] sm:text-base">Mağazaları keşfet</h2><span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-[#777] sm:text-xs">Tüm mağazalar <ArrowRight size={12}/></span></div><Store size={30} className="shrink-0 text-[#E8751C]"/></Link>
            <Link href="/kesfet" className="flex min-h-[104px] items-center justify-between rounded-md border border-[#E8E8E8] bg-white px-3 py-3 transition hover:border-[#F0B98F] sm:px-5"><div><span className="text-[9px] font-bold tracking-[.12em] text-[#D66A20]">VİDEOLU KEŞİF</span><h2 className="mt-1 text-[13px] font-extrabold text-[#292929] sm:text-base">Kombinlerden ilham al</h2><span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-[#777] sm:text-xs">Keşfet'e git <ArrowRight size={12}/></span></div><ShoppingBag size={29} className="shrink-0 text-[#E8751C]"/></Link>
          </div>
        </section>

        <section className="overflow-hidden rounded-md border border-[#EAEAEA] bg-white px-3 py-4 sm:px-5">
          <div className="mb-3 flex items-center justify-between"><div><h2 className="text-sm font-extrabold text-[#292929] sm:text-base">Popüler fenomen mağazaları</h2><p className="mt-0.5 text-[10px] text-[#888] sm:text-xs">Takip ettiğin tarzları keşfet</p></div><Link href="/fenomenler" className="inline-flex items-center gap-1 text-[10px] font-bold text-[#D96719] sm:text-xs">Tümünü gör <ChevronRight size={14}/></Link></div>
          {stores.length ? <div className="flex gap-4 overflow-x-auto pb-1 scrollbar-hide sm:gap-6">
            {stores.map((store) => <button key={store.id} type="button" onClick={() => {setActiveStore(activeStore===store.handle ? "" : store.handle);setActiveCategory("");document.getElementById("urun-vitrini")?.scrollIntoView({behavior:"smooth",block:"start"});}} className="w-[72px] shrink-0 text-center sm:w-[86px]">
              <span className={"mx-auto flex h-[70px] w-[70px] items-center justify-center rounded-full p-[3px] transition sm:h-[84px] sm:w-[84px] "+(activeStore===store.handle?"bg-[#F27A1A]":"bg-gradient-to-tr from-[#F27A1A] via-[#F27A1A] to-[#E9B04C]")}><span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-[#F6F6F6]">{store.avatar?<img src={store.avatar} alt={store.name} className="h-full w-full object-cover"/>:<span className="text-xl font-bold text-[#888]">{store.name.slice(0,1)}</span>}</span></span>
              <span className="mt-2 block truncate text-[10px] font-bold text-[#333] sm:text-xs">{store.name}</span><span className="mt-0.5 block truncate text-[9px] text-[#888] sm:text-[10px]">@{store.handle}</span>
            </button>)}
          </div> : <p className="py-6 text-center text-xs text-[#888]">Henüz mağaza bulunmuyor.</p>}
        </section>

        <section className="overflow-hidden rounded-md border border-[#EAEAEA] bg-white px-3 py-4 sm:px-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-extrabold text-[#292929] sm:text-base">Kategoriler</h2><span className="text-[10px] text-[#999] sm:text-xs">İlgilendiğin alanı seç</span></div>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button onClick={()=>setActiveCategory("")} className={"shrink-0 rounded-full border px-4 py-2 text-[11px] font-bold "+(!activeCategory?"border-[#F27A1A] bg-[#FFF4EB] text-[#D96719]":"border-[#EAEAEA] text-[#555]")}>Tümü</button>
            {categories.map((category)=><button key={category.id} onClick={()=>{setActiveCategory(activeCategory===category.slug?"":category.slug);setActiveStore("");}} className={"shrink-0 rounded-full border px-4 py-2 text-[11px] font-semibold transition "+(activeCategory===category.slug?"border-[#F27A1A] bg-[#FFF4EB] text-[#D96719]":"border-[#EAEAEA] text-[#555] hover:border-[#F0B98F]")}>{category.name}</button>)}
          </div>
        </section>

        {deals.length>0 && <section className="rounded-md border border-[#F2D2BA] bg-gradient-to-r from-[#FFF3E9] to-white p-3 sm:p-5"><div className="mb-4 flex items-center justify-between"><div><p className="text-[9px] font-extrabold tracking-[.12em] text-[#E8751C] sm:text-[10px]">FENOMENLERİN SEÇTİKLERİ</p><h2 className="mt-1 text-base font-extrabold text-[#292929] sm:text-lg">Fırsat ürünleri</h2></div><span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-[#D96719]">{deals.length} fırsat</span></div><ProductGrid items={deals.slice(0,5)}/></section>}

        <section id="urun-vitrini" className="scroll-mt-36 rounded-md border border-[#EAEAEA] bg-white p-3 sm:p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-[9px] font-extrabold tracking-[.12em] text-[#E8751C] sm:text-[10px]">BULDABUL VİTRİNİ</p><h2 className="mt-1 text-base font-extrabold text-[#292929] sm:text-lg">{activeStore ? stores.find(s=>s.handle===activeStore)?.name+" mağazası" : activeCategory ? categories.find(c=>c.slug===activeCategory)?.name+" ürünleri" : "Öne çıkan ürünler"}</h2><p className="mt-1 text-[10px] text-[#888] sm:text-xs">{filtered.length} ürün listeleniyor</p></div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="relative min-w-0 flex-1 sm:w-[270px] sm:flex-none"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#E8751C]"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Fenomen veya ürün ara..." className="h-9 w-full rounded border border-[#E6E6E6] bg-[#F7F7F7] pl-9 pr-3 text-[11px] outline-none focus:border-[#F27A1A] focus:bg-white"/></label>
              <label className="flex h-9 items-center gap-1.5 rounded border border-[#E6E6E6] px-2"><SlidersHorizontal size={14} className="text-[#777]"/><select aria-label="Sıralama" value={sort} onChange={e=>setSort(e.target.value)} className="max-w-[125px] bg-transparent text-[10px] text-[#555] outline-none"><option value="featured">Önerilen</option><option value="price-asc">Fiyat artan</option><option value="price-desc">Fiyat azalan</option><option value="rating">En yüksek puan</option></select></label>
              {(query||activeStore||activeCategory) && <button onClick={clearFilters} className="h-9 rounded px-2 text-[10px] font-bold text-[#D96719]">Temizle</button>}
            </div>
          </div>
          {unavailable ? <div className="py-12 text-center"><p className="text-sm font-semibold text-[#555]">Ürünler şu anda yüklenemiyor.</p><p className="mt-1 text-xs text-[#999]">Lütfen biraz sonra tekrar dene.</p></div> : filtered.length ? <ProductGrid items={filtered}/> : <div className="py-12 text-center"><p className="text-sm font-semibold text-[#555]">Aramana uygun ürün bulunamadı.</p><button onClick={clearFilters} className="mt-3 text-xs font-bold text-[#E8751C]">Filtreleri temizle</button></div>}
        </section>

        {featured.length>0 && <section className="rounded-md border border-[#EAEAEA] bg-white p-3 sm:p-5"><div className="mb-4 flex items-center justify-between"><div><p className="text-[9px] font-extrabold tracking-[.12em] text-[#E8751C]">MAĞAZA SEÇKİLERİ</p><h2 className="mt-1 text-base font-extrabold text-[#292929] sm:text-lg">Öne çıkan butikler</h2></div><Link href="/fenomenler" className="inline-flex items-center gap-1 text-[10px] font-bold text-[#D96719]">Tüm mağazalar <ChevronRight size={14}/></Link></div><div className="grid gap-3 sm:grid-cols-3">{featured.map((store,index)=><Link key={store.id} href={"/magaza/"+store.handle} className="group overflow-hidden rounded-md border border-[#EAEAEA] bg-[#FAFAFA] transition hover:border-[#F0B98F]"><div className="relative flex h-[112px] items-center justify-center overflow-hidden bg-gradient-to-br from-[#FFF0E3] to-[#F4E8DF] sm:h-[145px]"><span className="text-4xl font-black tracking-tight text-[#E8B18A]/70">{store.name.slice(0,1).toLocaleUpperCase("tr-TR")}</span><span className="absolute bottom-2 left-3 rounded bg-white/90 px-2 py-1 text-[9px] font-bold text-[#D96719]">BULDABUL MAĞAZASI</span></div><div className="flex items-center gap-3 p-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E8E8E8] bg-white">{store.avatar?<img src={store.avatar} alt={store.name} className="h-full w-full object-cover"/>:<Store size={17}/>}</span><span className="min-w-0 flex-1"><b className="block truncate text-xs text-[#333]">{store.name}</b><span className="mt-0.5 block truncate text-[10px] text-[#888]">{store.category||"Mağaza"}</span></span><span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-bold text-[#D96719]">İncele <ChevronRight size={13}/></span></div></Link>)}</div></section>}
      </div>
    </div>
  );
}
