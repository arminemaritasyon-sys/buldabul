import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, ChevronRight, Store, Truck, BadgeCheck, ShieldCheck, Info } from "lucide-react";
import { ProductRepo } from "@/lib/repositories/ProductRepo";
import { SellerRepo } from "@/lib/repositories/SellerRepo";
import { money } from "@/lib/utils";
import { ProductGrid } from "@/components/product/ProductGrid";
import { AddToCart } from "@/components/product/AddToCart";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const product = ProductRepo.bySlug((await params).slug);
  return { title: product?.title ?? "Ürün", description: product?.description, openGraph: { images: product ? [product.image] : [] } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = ProductRepo.bySlug((await params).slug);
  if (!product) notFound();
  const seller = SellerRepo.byId(product.sellerId)!;
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const colors = [...new Set(product.variants.map(v=>v.color))];
  const sizes = [...new Set(product.variants.map(v=>v.size))];

  return <main className="mx-auto max-w-[1120px] pb-10 pt-0 sm:px-5 sm:pt-5">
    <nav aria-label="Breadcrumb" className="mb-3 hidden items-center gap-1.5 text-[11px] text-[#888] sm:flex"><Link href="/" className="hover:text-brand">Ana sayfa</Link><ChevronRight size={13}/><Link href={"/kategori/" + product.category} className="hover:text-brand">{product.category}</Link><ChevronRight size={13}/><span className="max-w-[300px] truncate text-[#555]">{product.title}</span></nav>
    <div className="grid gap-0 md:grid-cols-[1.02fr_.98fr] md:gap-7">
      <section className="min-w-0">
        <div className="relative mx-auto aspect-[4/4.7] max-h-[680px] overflow-hidden bg-[#F8F8F8] sm:rounded-xl">
          <Image src={product.image} alt={product.title} fill priority sizes="(max-width:768px) 100vw,55vw" className="object-contain p-3 sm:p-5"/>
          {discount > 0 && <span className="absolute left-4 top-4 rounded-full bg-[#E84C3D] px-3 py-2 text-[11px] font-extrabold text-white shadow-sm">%{discount} indirim</span>}
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/90 px-3 py-2 shadow-sm"><span className="h-2.5 w-2.5 rounded-full bg-[#F27A1A]"/><span className="h-2 w-2 rounded-full bg-[#BDBDBD]"/></div>
        </div>
        <div className="flex items-center justify-center gap-2 border-b border-[#EEEEEE] bg-white py-3 text-[11px] text-[#777] sm:rounded-b-xl"><span className="flex items-center gap-1"><ShieldCheck size={14} className="text-[#168A59]"/> Güvenli alışveriş</span><span className="text-[#DDD]">|</span><span className="flex items-center gap-1"><Truck size={14} className="text-[#168A59]"/> Teslimat bilgisi ödeme adımında</span></div>
      </section>
      <section className="min-w-0 bg-white px-4 pb-4 pt-5 sm:rounded-xl sm:border sm:border-[#EEEEEE] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href={"/magaza/" + seller.handle} className="inline-flex items-center gap-1.5 text-[13px] font-extrabold text-[#333] hover:text-brand"><Store size={15} className="text-[#888]"/>{seller.name}<BadgeCheck size={16} className="fill-[#2789D7] text-white"/></Link>
          <Link href={"/kategori/"+product.category} className="text-[11px] font-semibold text-[#999]">{product.category}</Link>
        </div>
        <h1 className="mt-3 text-[21px] font-semibold leading-[1.38] tracking-[-.35px] text-[#343434] sm:text-[25px]">{product.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[13px]">
          <span className="font-bold text-[#333]">{product.rating.toFixed(1)}</span>
          <span className="flex items-center gap-0.5 text-[#F5B900]">{[1,2,3,4,5].map(n=><Star key={n} size={18} className={n<=Math.round(product.rating)?"fill-current":"text-[#E3E3E3]"}/>)}</span>
          <span className="text-[#AAA]">•</span><a href="#degerlendirmeler" className="font-medium text-[#777] underline decoration-[#CCC] underline-offset-2">{product.reviewCount.toLocaleString("tr-TR")} değerlendirme</a>
        </div>
        <div className="mt-5 border-y border-[#EEEEEE] py-4">
          {product.oldPrice && <div className="flex items-center gap-2"><span className="text-[14px] text-[#999] line-through">{money(product.oldPrice)}</span><span className="rounded-sm bg-[#FFF0E9] px-1.5 py-0.5 text-[11px] font-bold text-[#D65F20]">%{discount} indirim</span></div>}
          <p className="mt-1 text-[28px] font-extrabold tracking-[-.7px] text-[#E66F18] sm:text-[30px]">{money(product.price)}</p>
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-[#FFF8EC] px-3 py-3 text-[12px] leading-5 text-[#755A35]"><Info size={16} className="shrink-0 text-[#D68A30]"/> Ürüne ait seçenekleri ve güncel bilgileri sipariş öncesinde kontrol edebilirsin.</div>
        <div className="mt-5 space-y-4">
          {colors.length>0&&<div><p className="text-[13px] font-bold text-[#333]">Renk: <span className="font-medium text-[#555]">{colors.join(", ")}</span></p><div className="mt-2 flex flex-wrap gap-2">{colors.map(color=><span key={color} className="rounded-md border border-[#E4E4E4] px-3 py-2 text-[12px] text-[#444]">{color}</span>)}</div></div>}
          {sizes.length>0&&<div><p className="text-[13px] font-bold text-[#333]">Beden / seçenek</p><div className="mt-2 flex flex-wrap gap-2">{sizes.map(size=><span key={size} className="rounded-md border border-[#E4E4E4] px-3 py-2 text-[12px] text-[#444]">{size}</span>)}</div></div>}
        </div>
        <div className="hidden md:block"><AddToCart productId={product.id} variantId={product.variants[0].id} price={product.price}/></div>
        <p className="mt-5 border-t border-[#EEEEEE] pt-4 text-[13px] leading-6 text-[#666]">{product.description}</p>
      </section>
    </div>
    <section id="degerlendirmeler" className="mx-3 mt-5 scroll-mt-36 rounded-lg border border-[#EEEEEE] bg-white p-4 sm:mx-0 sm:mt-8 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0F0F0] pb-4">
        <div><p className="text-[10px] font-bold tracking-[.12em] text-[#E8751C]">ALICI YORUMLARI</p><h2 className="mt-1 text-lg font-extrabold text-[#292929]">Ürün değerlendirmeleri</h2></div>
        <div className="flex items-center gap-1.5"><Star size={17} className="fill-[#F5B900] text-[#F5B900]"/><b className="text-lg">{product.rating.toFixed(1)}</b><span className="text-xs text-[#888]">/ 5</span></div>
      </div>
      <div className="divide-y divide-[#F1F1F1]">
        {product.reviews.map(review=><article key={review.id} className="py-4"><div className="flex items-center justify-between gap-3"><b className="text-xs text-[#333]">{review.author}</b><span className="flex items-center gap-0.5 text-[10px] text-[#777]"><Star size={12} className="fill-[#F5B900] text-[#F5B900]"/>{review.rating}.0</span></div><h3 className="mt-1 text-sm font-bold text-[#444]">{review.title}</h3><p className="mt-1 text-xs leading-5 text-[#666]">{review.body}</p></article>)}
      </div>
    </section>
    <section className="mx-3 mt-7 sm:mx-0 sm:mt-9"><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-extrabold text-[#292929] sm:text-xl">Benzer ürünler</h2><Link href={"/kategori/" + product.category} className="text-xs font-bold text-[#E8751C]">Tümünü gör</Link></div><ProductGrid items={ProductRepo.all().filter(item=>item.category===product.category&&item.id!==product.id).slice(0,5)}/></section>
    <div className="md:hidden"><AddToCart productId={product.id} variantId={product.variants[0].id} price={product.price}/></div>
  </main>;
}
