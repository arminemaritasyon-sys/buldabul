"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  { eyebrow: "BULDABUL BEAUTY", title: "Kendine iyi gelen\nseçkiler.", copy: "Fenomenlerin keşfettiği bakım favorileri.", action: "Bakım seçkisini keşfet", href: "/fenomenler", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1800&q=85" },
  { eyebrow: "TARZINI YANSIT", title: "Her gününe\nyeni bir dokunuş.", copy: "Stilini tamamlayan özel parçalar.", action: "Moda ürünlerini gör", href: "/kategori/kadin", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1800&q=85" },
  { eyebrow: "YAŞAM ALANIN", title: "Küçük detaylar,\ güzel değişimler.", copy: "Yaşam alanına karakter katan seçimler.", action: "Ev yaşamı seçkisi", href: "/kategori/ev-yasam", image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85" }
];

export function CampaignCarousel() {
  const [active, setActive] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  useEffect(() => {
    const timer = window.setInterval(() => setActive((v) => (v + 1) % slides.length), 5600);
    return () => window.clearInterval(timer);
  }, []);
  const previous = () => setActive((v) => (v + slides.length - 1) % slides.length);
  const next = () => setActive((v) => (v + 1) % slides.length);
  return <section onTouchStart={(e) => setTouchStart(e.touches[0].clientX)} onTouchEnd={(e) => { if (touchStart === null) return; const delta = e.changedTouches[0].clientX - touchStart; if (Math.abs(delta) > 40) setActive((v) => (v + (delta < 0 ? 1 : slides.length - 1)) % slides.length); setTouchStart(null); }} onMouseDown={(e) => setTouchStart(e.clientX)} onMouseUp={(e) => { if (touchStart === null) return; const delta = e.clientX - touchStart; if (Math.abs(delta) > 50) setActive((v) => (v + (delta < 0 ? 1 : slides.length - 1)) % slides.length); setTouchStart(null); }} className="relative overflow-hidden rounded-[14px] bg-[#F4E3D3]" aria-label="Kaydırılabilir kampanyalar">
    <div className="relative aspect-[2.35/1] min-h-[150px] max-h-[190px] w-full sm:aspect-[2.6/1] sm:min-h-[240px] sm:max-h-[300px]">
      {slides.map((slide, index) => <div key={slide.eyebrow} aria-hidden={index !== active} className={"absolute inset-0 transition-opacity duration-700 ease-out " + (index === active ? "opacity-100" : "pointer-events-none opacity-0")}>
        <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${slide.image}")` }} />
        <div className="absolute inset-0 flex flex-col items-start justify-center px-4 py-4 text-[#35271D] sm:px-10 md:px-14">
          <span className="text-[9px] font-bold tracking-[.16em] text-[#B75C24] sm:text-xs">{slide.eyebrow}</span>
          <h1 className="mt-1.5 whitespace-pre-line text-[20px] font-bold leading-[1.08] tracking-[-.035em] sm:text-4xl md:text-[46px]">{slide.title}</h1>
          <p className="mt-2 max-w-[245px] text-[10px] leading-[1.35] text-[#6B5748] sm:mt-3 sm:max-w-[330px] sm:text-sm">{slide.copy}</p>
          <Link href={slide.href} tabIndex={index === active ? 0 : -1} className="mt-2.5 inline-flex items-center gap-1.5 border-b border-[#C86A2C] pb-1 text-[10px] font-bold text-[#A94F1B] transition-colors hover:text-[#71300F] sm:mt-4 sm:text-sm">{slide.action}<ChevronRight size={14}/></Link>
        </div>
      </div>)}
    </div>
    <button onClick={previous} aria-label="Önceki kampanya" className="absolute left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#333] shadow-sm transition hover:bg-white sm:flex"><ChevronLeft size={19}/></button>
    <button onClick={next} aria-label="Sonraki kampanya" className="absolute right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#333] shadow-sm transition hover:bg-white sm:flex"><ChevronRight size={19}/></button>
    <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5">{slides.map((slide, index) => <button key={slide.eyebrow} onClick={() => setActive(index)} aria-label={(index + 1) + ". kampanya"} aria-current={active === index} className={"h-1.5 rounded-full transition-all duration-300 " + (active === index ? "w-5 bg-[#B85B25]" : "w-1.5 bg-[#B85B25]/35")} />)}</div>
  </section>;
}
