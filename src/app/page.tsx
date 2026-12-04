import Image from "next/image";
import Link from "next/link";
import { products, sellers, categories } from "@/data/mock";
import { ProductGrid } from "@/components/product/ProductGrid";
import { FlashDeals } from "@/components/home/FlashDeals";
import { CampaignCarousel } from "@/components/home/CampaignCarousel";
import { ArrowRight, ChevronRight, BadgePercent, Flame, TrendingUp, TicketPercent } from "lucide-react";

const shortcuts = [
  { label: "Fırsatlar", href: "/kategori/firsatlar", Icon: BadgePercent },
  { label: "Flaş ürünler", href: "/kategori/flas-urunler", Icon: Flame },
  { label: "Kuponlar", href: "/kuponlar", Icon: TicketPercent },
  { label: "Çok satanlar", href: "/kategori/cok-satanlar", Icon: TrendingUp }
];

function SectionHeading({ eyebrow, title, href, action = "Tümünü gör" }: { eyebrow?: string; title: string; href?: string; action?: string }) {
  return <div className="mb-3 flex items-end justify-between gap-3 sm:mb-4">
    <div>{eyebrow && <p className="mb-1 text-[10px] font-bold tracking-[.12em] text-[#E8751C] sm:text-[11px]">{eyebrow}</p>}<h2 className="text-[18px] font-extrabold tracking-[-.45px] text-[#292929] sm:text-[22px]">{title}</h2></div>
    {href && <Link href={href} className="flex shrink-0 items-center gap-0.5 pb-0.5 text-[11px] font-bold text-[#E8751C] sm:text-[13px]">{action}<ChevronRight size={15}/></Link>}
  </div>;
}

export default function Home() {
  return <div className="mx-auto max-w-[1280px] space-y-6 px-2.5 pb-7 pt-3 sm:space-y-9 sm:px-5 sm:pt-5">
    <CampaignCarousel />

    <section className="grid grid-cols-4 gap-1 rounded-xl bg-white py-3 sm:gap-4 sm:py-4">
      {shortcuts.map(({ label, href, Icon }) => <Link key={label} href={href} className="group flex min-w-0 flex-col items-center gap-1.5 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFF2E8] text-[#E8751C] transition duration-200 group-hover:bg-[#FFE4D2] group-active:scale-95 sm:h-[54px] sm:w-[54px]"><Icon size={21} strokeWidth={1.8}/></span>
        <span className="text-[10px] font-semibold leading-tight text-[#444] sm:text-xs">{label}</span>
      </Link>)}
    </section>

    <section>
      <SectionHeading title="Kategorileri keşfet" href="/kategori/kadin" action="Tüm kategoriler"/>
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {categories.map((c) => <Link key={c.id} href={"/kategori/" + c.slug} className="shrink-0 rounded-full border border-[#E9E9E9] bg-white px-3.5 py-2 text-[11px] font-semibold text-[#444] transition duration-200 hover:border-[#F27A1A] hover:bg-[#FFF8F3] hover:text-[#D96813] active:scale-[.97] sm:px-4 sm:text-xs">{c.name}</Link>)}
      </div>
    </section>

    <FlashDeals items={products.slice(0, 10)}/>

    <section>
      <SectionHeading eyebrow="SOSYAL MEDYADAN BULDUN" title="Fenomenleri keşfet" href="/fenomenler"/>
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide sm:gap-5">
        {sellers.slice(0, 10).map((s) => <Link key={s.id} href={"/magaza/" + s.handle} className="group w-[66px] shrink-0 text-center sm:w-[82px]">
          <div className="rounded-full border border-[#F27A1A] p-[2px] transition-transform duration-300 group-hover:scale-[1.04]"><Image src={s.avatar} alt={s.name} width={82} height={82} className="aspect-square rounded-full object-cover"/></div>
          <p className="mt-1.5 truncate text-[10px] font-semibold text-[#444] sm:text-xs">{s.name.split(" ")[0]}</p>
          <p className="mt-0.5 text-[9px] text-[#999] sm:text-[10px]">{s.followers} takipçi</p>
        </Link>)}
      </div>
    </section>

    <section>
      <SectionHeading eyebrow="BUGÜN ÖNE ÇIKANLAR" title="Çok satanlar" href="/kategori/cok-satanlar"/>
      <ProductGrid items={[...products].sort((a, b) => b.sold - a.sold).slice(0, 10)}/>
    </section>

    <section className="overflow-hidden rounded-xl bg-[#292929]">
      <div className="flex flex-col justify-between gap-4 p-5 text-white sm:flex-row sm:items-center sm:px-8 sm:py-7">
        <div><p className="text-[10px] font-bold tracking-[.14em] text-[#FFB078]">İÇERİK ÜRETİCİLERİNE</p><h2 className="mt-1.5 text-xl font-extrabold tracking-[-.4px] sm:text-2xl">Takipçilerinle mağazanda buluş.</h2><p className="mt-1.5 text-xs text-white/70 sm:text-sm">Kendi seçkini oluştur, Buldabul&apos;da satışa başla.</p></div>
        <Link href="/satis-yap" className="inline-flex w-fit items-center gap-2 rounded-md bg-[#F27A1A] px-4 py-2.5 text-xs font-bold text-white transition duration-200 hover:bg-[#E06A0D] active:scale-[.98] sm:text-sm">Mağazanı aç <ArrowRight size={16}/></Link>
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
