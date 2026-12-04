import Link from"next/link";
import Image from"next/image";
import{products,sellers,categories}from"@/data/mock";
import{ProductGrid}from"@/components/product/ProductGrid";
import{FlashDeals}from"@/components/home/FlashDeals";
import{BadgePercent,Flame,TicketPercent,TrendingUp,ChevronRight,ArrowRight}from"lucide-react";
import{imageUrl}from"@/lib/utils";
const shortcuts=[{label:"Fırsat Ürünleri",href:"/kategori/firsatlar",Icon:BadgePercent},{label:"Flaş Ürünler",href:"/kategori/flas-urunler",Icon:Flame},{label:"Kuponlarım",href:"/kuponlar",Icon:TicketPercent},{label:"Çok Satanlar",href:"/kategori/cok-satanlar",Icon:TrendingUp}];
export default function Home(){
 return <div className="max-w-[1280px] mx-auto px-3 md:px-5 py-4 md:py-6 space-y-7 md:space-y-10">
  <section className="grid md:grid-cols-[1.7fr_1fr] gap-3">
   <Link href="/fenomenler" className="relative min-h-[260px] md:min-h-[350px] overflow-hidden rounded-xl bg-[#F27A1A] text-white group">
    <Image src={imageUrl("buldabul-campaign-fashion",1400,900)} alt="Buldabul'da sezonun seçili ürünleri" fill priority sizes="(max-width:768px) 100vw, 66vw" className="object-cover opacity-65 transition-transform duration-700 group-hover:scale-[1.03]"/>
    <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-transparent"/>
    <div className="absolute inset-0 flex flex-col justify-center p-6 md:p-10 max-w-2xl">
     <span className="text-xs md:text-sm font-bold tracking-[.18em]">BULDABUL SEÇKİSİ</span>
     <h1 className="mt-3 text-3xl md:text-5xl font-bold leading-[1.08]">Fenomenlerin<br/>favorileri burada.</h1>
     <p className="mt-3 max-w-md text-sm md:text-base text-white/90">Sosyal medyada keşfet. Beğendiğin ürünleri tek yerde bul.</p>
     <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-[#333]">Şimdi keşfet <ArrowRight size={17}/></span>
    </div>
    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5"><i className="h-1.5 w-6 rounded-full bg-white"/><i className="h-1.5 w-1.5 rounded-full bg-white/60"/><i className="h-1.5 w-1.5 rounded-full bg-white/60"/></div>
   </Link>
   <div className="grid grid-cols-2 md:grid-cols-1 gap-3">
    <Link href="/fenomenler" className="relative min-h-[145px] md:min-h-0 md:flex-1 overflow-hidden rounded-xl bg-[#FCE9D9] p-4 md:p-6 flex flex-col justify-between">
     <div><p className="text-xs font-bold text-[#B9530D]">BULDABUL&apos;DA</p><h2 className="mt-1 text-lg md:text-2xl font-bold text-[#333]">Fenomen seçimi</h2></div><span className="flex items-center gap-1 text-sm font-semibold text-[#B9530D]">Keşfet <ChevronRight size={16}/></span>
    </Link>
    <Link href="/satis-yap" className="relative min-h-[145px] md:min-h-0 md:flex-1 overflow-hidden rounded-xl bg-[#292929] p-4 md:p-6 flex flex-col justify-between text-white">
     <div><p className="text-xs font-bold text-[#FFB078]">İÇERİK ÜRETİCİLERİNE</p><h2 className="mt-1 text-lg md:text-2xl font-bold">Mağazanı aç</h2></div><span className="flex items-center gap-1 text-sm font-semibold text-white">Başvur <ChevronRight size={16}/></span>
    </Link>
   </div>
  </section>
  <section className="rounded-xl bg-white p-4 md:p-5">
   <div className="flex items-center justify-between mb-4"><h2 className="text-base md:text-lg font-bold">Hızlı keşfet</h2><Link href="/kategori/firsatlar" className="text-xs font-semibold text-brand">Tüm fırsatlar</Link></div>
   <div className="grid grid-cols-4 gap-2 md:gap-5">{shortcuts.map(({label,href,Icon})=><Link key={label} href={href} className="flex flex-col items-center gap-2 text-center group"><span className="flex h-14 w-14 md:h-[68px] md:w-[68px] items-center justify-center rounded-full bg-[#FFF2E8] text-[#F27A1A] transition-colors group-hover:bg-[#FFE2CE]"><Icon size={24} strokeWidth={1.8}/></span><span className="text-[11px] md:text-sm font-semibold leading-tight">{label}</span></Link>)}</div>
  </section>
  <section>
   <div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-semibold text-brand">SANA ÖZEL SEÇİMLER</p><h2 className="text-xl md:text-2xl font-bold">Kategoriler</h2></div><Link href="/kategori/kadin" className="flex items-center gap-1 text-sm font-semibold text-brand">Tüm kategoriler <ChevronRight size={16}/></Link></div>
   <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">{categories.map((c,i)=><Link key={c.id} href={"/kategori/"+c.slug} className="shrink-0 rounded-full border border-[#EAEAEA] bg-white px-4 py-2.5 text-sm font-semibold transition-colors hover:border-brand hover:text-brand">{c.name}</Link>)}</div>
  </section>
  <FlashDeals items={products.slice(0,10)}/>
  <section className="space-y-4"><div className="flex items-end justify-between"><div><p className="text-xs font-semibold text-brand">FENOMENLERİN SEÇTİKLERİ</p><h2 className="text-xl md:text-2xl font-bold">Fenomenleri keşfet</h2></div><Link href="/fenomenler" className="flex items-center gap-1 text-sm font-semibold text-brand">Tümünü gör <ChevronRight size={16}/></Link></div><div className="flex gap-4 overflow-x-auto pb-2">{sellers.slice(0,10).map(s=><Link key={s.id} href={"/magaza/"+s.handle} className="w-[76px] md:w-[88px] shrink-0 text-center"><div className="rounded-full border-2 border-[#F27A1A] p-[3px]"><Image src={s.avatar} alt={s.name} width={80} height={80} className="aspect-square rounded-full object-cover"/></div><p className="mt-2 truncate text-xs font-semibold">{s.name.split(" ")[0]}</p></Link>)}</div></section>
  <section className="space-y-4"><div className="flex items-end justify-between"><div><p className="text-xs font-semibold text-brand">BUGÜNÜN FAVORİLERİ</p><h2 className="text-xl md:text-2xl font-bold">Çok satanlar</h2></div><Link href="/kategori/cok-satanlar" className="flex items-center gap-1 text-sm font-semibold text-brand">Hepsini gör <ChevronRight size={16}/></Link></div><ProductGrid items={[...products].sort((a,b)=>b.sold-a.sold).slice(0,10)}/></section>
  <section className="space-y-4"><div><p className="text-xs font-semibold text-brand">YENİ KEŞİFLER</p><h2 className="text-xl md:text-2xl font-bold">Yeni gelenler</h2></div><ProductGrid items={products.slice(20,30)}/></section>
  <section className="rounded-xl bg-[#292929] p-6 md:p-9 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-5"><div><p className="text-xs font-bold tracking-wider text-[#FFB078]">BULDABUL AİLESİNE KATIL</p><h2 className="mt-2 text-2xl md:text-3xl font-bold">Sen de mağazanı aç.</h2><p className="mt-2 text-sm text-white/70">Takipçilerinle buluşturmak istediğin ürünleri paylaş.</p></div><Link href="/satis-yap" className="inline-flex items-center gap-2 rounded-lg bg-[#F27A1A] px-5 py-3 text-sm font-bold text-white hover:bg-[#E06A0D]">Başvuru yap <ArrowRight size={17}/></Link></section>
 </div>
}