import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, ChevronRight, Store, MessageCircle, Truck } from "lucide-react";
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

  return <div className="mx-auto max-w-[1120px] px-2.5 pb-8 pt-3 sm:px-5 sm:pt-6">
    <nav aria-label="Breadcrumb" className="mb-3 hidden items-center gap-1.5 text-[11px] text-[#888] sm:flex"><Link href="/" className="hover:text-brand">Ana sayfa</Link><ChevronRight size={13}/><Link href={"/kategori/" + product.category} className="hover:text-brand">{product.category}</Link><ChevronRight size={13}/><span className="max-w-[300px] truncate text-[#555]">{product.title}</span></nav>
    <div className="grid gap-4 md:grid-cols-[1.05fr_.95fr] md:gap-8">
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-[#F1F1F1] md:rounded-xl">
        <Image src={product.image} alt={product.title} fill priority sizes="(max-width:768px) 100vw,55vw" className="object-cover"/>
        {discount > 0 && <span className="absolute left-3 top-3 rounded bg-[#E84C3D] px-2 py-1 text-xs font-bold text-white">%{discount} indirim</span>}
      </div>
      <div className="rounded-lg bg-white p-4 sm:p-6 md:rounded-xl">
        <Link href={"/magaza/" + seller.handle} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#555] hover:text-brand"><Store size={14}/>{seller.name}<ChevronRight size={13}/></Link>
        <h1 className="mt-2 text-[19px] font-extrabold leading-[1.25] tracking-[-.4px] text-[#292929] sm:text-2xl">{product.title}</h1>
        <a href="#degerlendirmeler" className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#666]"><Star size={14} className="fill-[#F5B900] text-[#F5B900]"/><b className="text-[#333]">{product.rating.toFixed(1)}</b><span>({product.reviewCount.toLocaleString("tr-TR")} değerlendirme)</span><ChevronRight size={13}/></a>
        <div className="mt-4 border-y border-[#F0F0F0] py-4">
          {product.oldPrice && <div className="flex items-center gap-2"><span className="text-sm text-[#999] line-through">{money(product.oldPrice)}</span><span className="rounded-sm bg-[#FFF0E9] px-1.5 py-0.5 text-[10px] font-bold text-[#D65F20]">%{discount} indirim</span></div>}
          <p className="mt-0.5 text-[25px] font-extrabold tracking-[-.7px] text-[#E66F18]">{money(product.price)}</p>
        </div>
        <div className="mt-4">
          <p className="text-xs font-bold text-[#333]">Renk ve beden seçenekleri</p>
          <div className="mt-2 flex flex-wrap gap-2">{product.variants.map((variant) => <span key={variant.id} className="rounded-md border border-[#E5E5E5] bg-white px-3 py-2 text-[11px] font-medium text-[#444]">{variant.color} / {variant.size}</span>)}</div>
        </div>
        <AddToCart productId={product.id} variantId={product.variants[0].id}/>
        <div className="mt-4 flex items-center gap-2 border-t border-[#F0F0F0] pt-4 text-[11px] text-[#666]"><Truck size={15} className="text-[#15945C]"/> Teslimat ve gönderim bilgileri sipariş aşamasında gösterilir.</div>
        <p className="mt-3 text-xs leading-5 text-[#777]">{product.description}</p>
      </div>
    </div>

    <section id="degerlendirmeler" className="mt-5 scroll-mt-36 rounded-lg border border-[#EEEEEE] bg-white p-4 sm:mt-8 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0F0F0] pb-4">
        <div><p className="text-[10px] font-bold tracking-[.12em] text-[#E8751C]">ALICI YORUMLARI</p><h2 className="mt-1 text-lg font-extrabold text-[#292929]">Ürün değerlendirmeleri</h2></div>
        <div className="flex items-center gap-1.5"><Star size={17} className="fill-[#F5B900] text-[#F5B900]"/><b className="text-lg">{product.rating.toFixed(1)}</b><span className="text-xs text-[#888]">/ 5</span></div>
      </div>
      <div className="divide-y divide-[#F1F1F1]">
        {product.reviews.map((review) => <article key={review.id} className="py-4">
          <div className="flex items-center justify-between gap-3"><b className="text-xs text-[#333]">{review.author}</b><span className="flex items-center gap-0.5 text-[10px] text-[#777]"><Star size={12} className="fill-[#F5B900] text-[#F5B900]"/>{review.rating}.0</span></div>
          <h3 className="mt-1 text-sm font-bold text-[#444]">{review.title}</h3><p className="mt-1 text-xs leading-5 text-[#666]">{review.body}</p>
        </article>)}
      </div>
    </section>

    <section className="mt-7 sm:mt-9"><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-extrabold text-[#292929] sm:text-xl">Benzer ürünler</h2><Link href={"/kategori/" + product.category} className="text-xs font-bold text-[#E8751C]">Tümünü gör</Link></div><ProductGrid items={ProductRepo.all().filter((item) => item.category === product.category && item.id !== product.id).slice(0, 5)}/></section>
  </div>;
}
