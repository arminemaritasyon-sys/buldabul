"use client";
import Image from "next/image";
import Link from "next/link";
import { useFavorites } from "@/store/favorites";
import { products } from "@/data/mock";
import { money } from "@/lib/utils";
import { Heart, Star, Trash2, ArrowRight } from "lucide-react";

export default function Favorites() {
  const ids=useFavorites((s)=>s.ids);
  const toggle=useFavorites((s)=>s.toggle);
  const list=products.filter((p)=>ids.includes(p.id));
  return <main className="mx-auto min-h-[65vh] max-w-[900px] px-3 pb-10 pt-5 sm:px-5 sm:pt-8">
    <div className="mb-5 flex items-end justify-between"><div><p className="text-[11px] font-bold tracking-[.12em] text-[#E8751C]">KAYDETTİKLERİN</p><h1 className="mt-1 text-[25px] font-extrabold tracking-[-.6px] text-[#292929]">Favorilerim <span className="text-base font-semibold text-[#999]">({list.length})</span></h1></div></div>
    {!list.length?<section className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-white px-5 text-center"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF2E8] text-[#E8751C]"><Heart size={27} strokeWidth={1.5}/></span><h2 className="mt-4 text-lg font-extrabold text-[#333]">Henüz favorin yok</h2><p className="mt-1 text-sm text-[#888]">Beğendiğin ürünleri kalp simgesine dokunarak burada saklayabilirsin.</p><Link href="/" className="mt-5 rounded-lg bg-[#F27A1A] px-6 py-3 text-sm font-bold text-white">Ürünleri keşfet</Link></section>:
    <section className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white divide-y divide-[#EEEEEE]">
      {list.map((p)=><article key={p.id} className="flex gap-3 p-3 sm:gap-4 sm:p-4">
        <Link href={"/urun/"+p.slug} className="relative h-[112px] w-[94px] shrink-0 overflow-hidden rounded-lg bg-[#F7F7F7] sm:h-[126px] sm:w-[108px]"><Image src={p.image} alt={p.title} fill sizes="110px" className="object-contain p-1"/></Link>
        <div className="flex min-w-0 flex-1 flex-col py-0.5">
          <Link href={"/urun/"+p.slug} className="line-clamp-2 text-[13px] font-semibold leading-5 text-[#333] sm:text-sm">{p.title}</Link>
          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-[#777]"><Star size={13} className="fill-[#F5B900] text-[#F5B900]"/><b className="text-[#444]">{p.rating.toFixed(1)}</b><span>({p.reviewCount.toLocaleString("tr-TR")})</span></div>
          <div className="mt-auto flex items-end justify-between gap-2 pt-2"><b className="text-[16px] font-extrabold text-[#E8751C]">{money(p.price)}</b><div className="flex items-center gap-2"><button onClick={()=>toggle(p.id)} aria-label="Favorilerden kaldır" className="flex h-8 w-8 items-center justify-center rounded-full text-[#888] transition hover:bg-[#FFF1E8] hover:text-[#D65F20]"><Trash2 size={15}/></button><Link href={"/urun/"+p.slug} className="flex items-center gap-1 rounded-md border border-[#F27A1A] px-2.5 py-2 text-[11px] font-bold text-[#E8751C] transition hover:bg-[#FFF5ED]">Ürüne git <ArrowRight size={13}/></Link></div></div>
        </div>
      </article>)}
    </section>}
  </main>;
}
