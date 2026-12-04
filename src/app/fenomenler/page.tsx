import Image from "next/image";
import Link from "next/link";
import { sellers } from "@/data/mock";
import { ArrowRight, Star, Users } from "lucide-react";

export const metadata = { title: "Fenomenleri Keşfet | Buldabul", description: "Sosyal medyada takip ettiğin içerik üreticilerinin seçkilerini keşfet." };

export default function Influencers() {
  return <main className="mx-auto max-w-[1180px] px-3 pb-10 pt-5 sm:px-5 sm:pt-8">
    <section className="relative overflow-hidden rounded-2xl bg-[#292521] px-5 py-7 text-white sm:px-9 sm:py-10">
      <div className="relative z-10 max-w-[560px]">
        <p className="text-[11px] font-bold tracking-[.16em] text-[#FFB477] sm:text-xs">BULDABUL TOPLULUĞU</p>
        <h1 className="mt-2 text-[27px] font-extrabold leading-tight tracking-[-.8px] sm:text-4xl">Takip ettiğin isimlerin<br className="hidden sm:block"/> seçkilerini keşfet.</h1>
        <p className="mt-3 max-w-[440px] text-sm leading-6 text-white/75">Sosyal medyada gördüğün ürünler, onları seçen içerik üreticilerinin mağazalarında.</p>
        <a href="#tum-fenomenler" className="mt-5 inline-flex items-center gap-2 rounded-md bg-white px-4 py-3 text-sm font-bold text-[#292521] transition hover:-translate-y-0.5">Fenomenleri keşfet <ArrowRight size={16}/></a>
      </div>
      <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[42px] border-white/[.06] sm:right-10 sm:top-[-130px] sm:h-[420px] sm:w-[420px]"/>
      <div className="pointer-events-none absolute -bottom-28 right-24 h-64 w-64 rounded-full bg-[#F27A1A]/15 blur-3xl"/>
    </section>
    <section className="mt-7">
      <div className="mb-4 flex items-end justify-between"><div><p className="text-[11px] font-bold tracking-[.12em] text-[#E8751C]">ÖNE ÇIKANLAR</p><h2 className="mt-1 text-xl font-extrabold text-[#292929] sm:text-2xl">Popüler fenomenler</h2></div><span className="text-xs text-[#888]">{sellers.length} mağaza</span></div>
      <div className="flex gap-4 overflow-x-auto rounded-xl bg-white p-4 scrollbar-hide sm:gap-6">
        {sellers.slice(0,8).map((s) => <Link key={s.id} href={"/magaza/"+s.handle} className="w-[76px] shrink-0 text-center sm:w-[88px]">
          <div className="mx-auto h-[76px] w-[76px] rounded-full bg-gradient-to-tr from-[#F27A1A] via-[#F8B65C] to-[#E85C38] p-[3px] sm:h-[88px] sm:w-[88px]"><div className="h-full w-full rounded-full bg-white p-[2px]"><Image src={s.avatar} alt={s.name} width={88} height={88} className="h-full w-full rounded-full object-cover"/></div></div>
          <p className="mt-2 truncate text-xs font-bold text-[#333]">{s.name.split(" ")[0]}</p><p className="mt-0.5 text-[10px] text-[#888]">{s.followers}</p>
        </Link>)}
      </div>
    </section>
    <section id="tum-fenomenler" className="mt-8 scroll-mt-32">
      <div className="mb-4"><p className="text-[11px] font-bold tracking-[.12em] text-[#E8751C]">BULDABUL MAĞAZALARI</p><h2 className="mt-1 text-xl font-extrabold text-[#292929] sm:text-2xl">Tüm fenomenler</h2></div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sellers.map((s) => <Link key={s.id} href={"/magaza/"+s.handle} className="group flex items-center gap-3 rounded-xl border border-[#EAEAEA] bg-white p-3.5 transition duration-200 hover:-translate-y-0.5 hover:border-[#F2C39F] hover:shadow-[0_8px_24px_rgba(0,0,0,.055)]">
          <div className="h-[62px] w-[62px] shrink-0 rounded-full bg-gradient-to-tr from-[#F27A1A] to-[#F8B65C] p-[2px]"><Image src={s.avatar} alt={s.name} width={62} height={62} className="h-full w-full rounded-full border-2 border-white object-cover"/></div>
          <div className="min-w-0 flex-1"><h3 className="truncate text-[14px] font-extrabold text-[#333]">{s.name}</h3><p className="mt-0.5 text-xs text-[#777]">{s.category}</p><div className="mt-1.5 flex items-center gap-3 text-[11px] text-[#888]"><span className="flex items-center gap-1"><Users size={12}/>{s.followers}</span><span className="flex items-center gap-1"><Star size={12} className="fill-[#F5B900] text-[#F5B900]"/>{s.rating.toFixed(1)}</span></div></div>
          <ArrowRight size={17} className="shrink-0 text-[#AAA] transition group-hover:translate-x-1 group-hover:text-[#E8751C]"/>
        </Link>)}
      </div>
    </section>
  </main>;
}
