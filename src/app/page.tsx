import Image from "next/image";
import Link from "next/link";
import { products, sellers, categories } from "@/data/mock";
import { ProductGrid } from "@/components/product/ProductGrid";
import { FlashDeals } from "@/components/home/FlashDeals";
import { CampaignCarousel } from "@/components/home/CampaignCarousel";
import { ArrowRight, ChevronRight } from "lucide-react";

function SectionHeading({ eyebrow, title, href, action = "Tümünü gör" }: { eyebrow?: string; title: string; href?: string; action?: string }) {
  return <div className="mb-3 flex items-end justify-between gap-3 sm:mb-4">
    <div>{eyebrow && <p className="mb-1 text-[11px] font-bold tracking-[.1em] text-[#E8751C] sm:text-xs">{eyebrow}</p>}<h2 className="text-[20px] font-extrabold tracking-[-.45px] text-[#292929] sm:text-[23px]">{title}</h2></div>
    {href && <Link href={href} className="flex shrink-0 items-center gap-0.5 pb-0.5 text-xs font-bold text-[#E8751C] sm:text-sm">{action}<ChevronRight size={16}/></Link>}
  </div>;
}

function InfluencerStories() {
  return <section className="rounded-xl bg-white px-3 py-3.5 sm:px-4">
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-[16px] font-extrabold tracking-[-.25px] text-[#292929] sm:text-lg">Fenomenleri keşfet</h2>
      <Link href="/fenomenler" className="text-xs font-bold text-[#E8751C] sm:text-sm">Tümünü gör</Link>
    </div>
    <div className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-1 scrollbar-hide sm:gap-5">
      {sellers.slice(0, 12).map((s, i) => <Link key={s.id} href={"/magaza/" + s.handle} className="group w-[66px] shrink-0 snap-start text-center sm:w-[78px]">
        <div className="relative mx-auto h-[64px] w-[64px] shrink-0 rounded-full bg-gradient-to-tr from-[#F27A1A] via-[#F7B34D] to-[#E85C38] p-[2.5px] transition-transform duration-200 group-active:scale-95 sm:h-[76px] sm:w-[76px]">
          <div className="h-full w-full rounded-full bg-white p-[2px]"><Image src={s.avatar} alt={s.name} width={76} height={76} className="h-full w-full rounded-full object-cover"/></div>
          {i === 0 && <span className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-white bg-[#F27A1A]"/>}
        </div>
        <p className="mt-1.5 truncate text-[12px] font-semibold text-[#333] sm:text-[13px]">{s.name.split(" ")[0]}</p>
      </Link>)}
    </div>
  </section>;
}

export default function Home() {
  return <div className="mx-auto max-w-[1280px] space-y-5 px-2.5 pb-7 pt-2.5 sm:space-y-8 sm:px-5 sm:pt-4">
    <CampaignCarousel />
    <InfluencerStories />

    <section>
      <SectionHeading title="Kategorileri keşfet" href="/kategori/kadin" action="Tüm kategoriler"/>
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {categories.map((c) => <Link key={c.id} href={"/kategori/" + c.slug} className="shrink-0 rounded-full border border-[#E5E5E5] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#444] transition duration-200 hover:border-[#F27A1A] hover:bg-[#FFF8F3] active:scale-[.97] sm:text-sm">{c.name}</Link>)}
      </div>
    </section>

    <FlashDeals items={products.slice(0, 10)}/>

    <section>
      <SectionHeading eyebrow="BUGÜN ÖNE ÇIKANLAR" title="Çok satanlar" href="/kategori/cok-satanlar"/>
      <ProductGrid items={[...products].sort((a, b) => b.sold - a.sold).slice(0, 10)}/>
    </section>

    <section className="overflow-hidden rounded-xl bg-[#292929]">
      <div className="flex flex-col justify-between gap-4 p-5 text-white sm:flex-row sm:items-center sm:px-8 sm:py-7">
        <div><p className="text-[11px] font-bold tracking-[.14em] text-[#FFB078] sm:text-xs">İÇERİK ÜRETİCİLERİNE</p><h2 className="mt-1.5 text-xl font-extrabold tracking-[-.4px] sm:text-2xl">Takipçilerinle mağazanda buluş.</h2><p className="mt-1.5 text-sm text-white/70">Kendi seçkini oluştur, Buldabul&apos;da satışa başla.</p></div>
        <Link href="/satis-yap" className="inline-flex w-fit items-center gap-2 rounded-md bg-[#F27A1A] px-4 py-3 text-sm font-bold text-white transition duration-200 hover:bg-[#E06A0D] active:scale-[.98]">Mağazanı aç <ArrowRight size={16}/></Link>
      </div>
    </section>

    <section>
      <SectionHeading eyebrow="YENİ GELENLER" title="Yeni keşifler" href="/kategori/yeni-gelenler"/>
      <ProductGrid items={products.slice(20, 30)}/>
    </section>

    <section>
      <SectionHeading eyebrow="FENOMENLERDEN SEÇKİLER" title="Onların favorileri" href="/fenomenler"/>
      <ProductGrid items={products.slice(30, 38)}/>
    </section>
  </div>;
}
