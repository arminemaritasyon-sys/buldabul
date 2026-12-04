"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { imageUrl } from "@/lib/utils";

const slides = [
  { eyebrow: "BULDABUL SEÇKİSİ", title: "Sosyal medyada gördün.\nBuldabul'da bul.", copy: "Fenomenlerin seçtiği ürünleri güvenle keşfet.", action: "Seçkileri keşfet", href: "/fenomenler", image: imageUrl("buldabul-campaign-fashion", 1500, 720), tone: "from-[#25170F]/80 via-[#25170F]/35 to-transparent" },
  { eyebrow: "GÜNÜN FIRSATLARI", title: "Sevdiğin ürünler,\nkaçırılmayacak fiyatlar.", copy: "Öne çıkan fırsatları şimdi incele.", action: "Fırsatları gör", href: "/kategori/firsatlar", image: imageUrl("buldabul-campaign-deals", 1500, 720), tone: "from-[#27180E]/80 via-[#27180E]/30 to-transparent" },
  { eyebrow: "KENDİ TARZINI BUL", title: "Yeni favorinle\ntanışmaya hazır mısın?", copy: "Gerçek içerik üreticilerinin seçkileri tek yerde.", action: "Fenomenleri keşfet", href: "/fenomenler", image: imageUrl("buldabul-campaign-lifestyle", 1500, 720), tone: "from-[#211A16]/80 via-[#211A16]/30 to-transparent" }
];

export function CampaignCarousel() {
  const [active, setActive] = useState(0);\n  const [touchStart, setTouchStart] = useState<number | null>(null);
  useEffect(() => {
    const timer = window.setInterval(() => setActive((v) => (v + 1) % slides.length), 5600);
    return () => window.clearInterval(timer);
  }, []);
  const previous = () => setActive((v) => (v + slides.length - 1) % slides.length);
  const next = () => setActive((v) => (v + 1) % slides.length);
  return <section onTouchStart={(e) => setTouchStart(e.touches[0].clientX)} onTouchEnd={(e) => { if (touchStart === null) return; const delta = e.changedTouches[0].clientX - touchStart; if (Math.abs(delta) > 40) setActive((v) => (v + (delta < 0 ? 1 : slides.length - 1)) % slides.length); setTouchStart(null); }} onMouseDown={(e) => setTouchStart(e.clientX)} onMouseUp={(e) => { if (touchStart === null) return; const delta = e.clientX - touchStart; if (Math.abs(delta) > 50) setActive((v) => (v + (delta < 0 ? 1 : slides.length - 1)) % slides.length); setTouchStart(null); }} className="relative overflow-hidden rounded-[14px] bg-[#33251C] shadow-[0_2px_10px_rgba(0,0,0,.06)]" aria-label="Kaydırılabilir kampanyalar">
    <div className="relative aspect-[2.05/1] min-h-[165px] max-h-[205px] w-full sm:aspect-[2.6/1] sm:min-h-[240px] sm:max-h-[300px]">
      {slides.map((slide, index) => <div key={slide.eyebrow} aria-hidden={index !== active} className={"absolute inset-0 transition-opacity duration-700 ease-out " + (index === active ? "opacity-100" : "pointer-events-none opacity-0")}>
        <Image src={slide.image} alt="" fill priority={index === 0} sizes="(max-width:768px) 100vw, 1200px" className="object-cover" />
        <div className={"absolute inset-0 bg-gradient-to-r " + slide.tone} />
        <div className="absolute inset-0 flex flex-col items-start justify-center px-4 py-4 text-white sm:px-10 md:px-14">
          <span className="text-[10px] font-bold tracking-[.17em] sm:text-xs">{slide.eyebrow}</span>
          <h1 className="mt-2 whitespace-pre-line text-[21px] font-extrabold leading-[1.08] tracking-[-.035em] sm:text-4xl md:text-[48px]">{slide.title}</h1>
          <p className="mt-3 max-w-[300px] text-[11px] leading-4 text-white/90 sm:text-sm">{slide.copy}</p>
          <Link href={slide.href} tabIndex={index === active ? 0 : -1} className="mt-3 inline-flex items-center gap-2 rounded-md bg-white px-3.5 py-2 text-[11px] font-bold text-[#292929] transition-transform duration-200 hover:-translate-y-0.5 active:scale-[.98] sm:px-5 sm:py-3 sm:text-sm">{slide.action}<ChevronRight size={16}/></Link>
        </div>
      </div>)}
    </div>
    <button onClick={previous} aria-label="Önceki kampanya" className="absolute left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#333] shadow-sm transition hover:bg-white sm:flex"><ChevronLeft size={19}/></button>
    <button onClick={next} aria-label="Sonraki kampanya" className="absolute right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#333] shadow-sm transition hover:bg-white sm:flex"><ChevronRight size={19}/></button>
    <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/20 px-2.5 py-1.5 backdrop-blur-sm">{slides.map((slide, index) => <button key={slide.eyebrow} onClick={() => setActive(index)} aria-label={(index + 1) + ". kampanya"} aria-current={active === index} className={"h-1.5 rounded-full transition-all duration-300 " + (active === index ? "w-6 bg-white" : "w-1.5 bg-white/65")} />)}</div>
  </section>;
}
