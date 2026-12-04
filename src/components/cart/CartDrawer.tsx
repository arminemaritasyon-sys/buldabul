"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/store/cart";
import { money } from "@/lib/utils";
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";

type Product = {
  id: string;
  slug: string;
  title: string;
  price: number;
  image: string;
  storeName: string;
  variants: { id: string; stock: number; title: string }[];
};

type CartRow = {
  item: { productId: string; variantId: string; quantity: number };
  product: Product;
  variant: { id: string; stock: number; title: string };
};

export function CartDrawer() {
  const items = useCart((s) => s.items);
  const quantity = useCart((s) => s.quantity);
  const remove = useCart((s) => s.remove);
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("buldabul:open-cart", show);
    return () => window.removeEventListener("buldabul:open-cart", show);
  }, []);

  useEffect(() => {
    let live = true;
    if (!open) return;
    setLoading(true);
    if (!items.length) {
      setProducts([]);
      setLoading(false);
      return;
    }
    fetch("/api/cart-products?ids=" + encodeURIComponent(items.map((x) => x.productId).join(",")), { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { if (live) setProducts(d.products || []); })
      .catch(() => {})
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [open, items]);

  useEffect(() => {
    if (!open) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener("keydown", key);
    };
  }, [open]);

  const rows = useMemo(() => items.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId);
    return product && variant ? { item, product, variant } : null;
  }).filter(Boolean) as CartRow[], [items, products]);
  const total = rows.reduce((sum, row) => sum + row.product.price * row.item.quantity, 0);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[150]">
      <button
        aria-label="Sepeti kapat"
        onClick={() => setOpen(false)}
        className="absolute inset-0 bg-[#17202b]/25 backdrop-blur-md"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Alışveriş sepeti"
        className="absolute inset-y-3 right-3 flex w-[min(88vw,520px)] min-w-0 flex-col overflow-hidden rounded-[28px] border border-white/70 bg-white/80 shadow-[0_24px_80px_rgba(25,35,45,.22)] backdrop-blur-2xl animate-[drawer-in_.24s_cubic-bezier(.2,.8,.2,1)] md:w-[min(50vw,620px)]"
      >
        <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-white/70 bg-white/55 px-5 sm:px-7">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#252525]">Sepetim</h2>
            <p className="mt-0.5 text-[11px] text-[#777]">{items.reduce((n, item) => n + item.quantity, 0)} ürün</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label="Kapat"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-white/75 text-[#454545] shadow-sm transition hover:bg-white active:scale-95"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-3 py-3 sm:px-5">
          {loading ? (
            <div className="skeleton m-2 h-36 rounded-2xl" />
          ) : !rows.length ? (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center px-5 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white bg-white/75 text-[#E8751C] shadow-sm">
                <ShoppingBag size={26} />
              </span>
              <h3 className="mt-4 font-extrabold text-[#292929]">Sepetin henüz boş</h3>
              <p className="mt-1 max-w-[230px] text-sm leading-6 text-[#888]">Beğendiğin ürünleri sepete ekleyebilirsin.</p>
              <button onClick={() => setOpen(false)} className="mt-5 rounded-full bg-[#F27A1A] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20">
                Alışverişe devam et
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {rows.map(({ item, product, variant }) => (
                <article key={item.productId + item.variantId} className="flex gap-3 rounded-2xl border border-white/90 bg-white/65 p-3 shadow-[0_4px_18px_rgba(20,30,40,.045)]">
                  <Link href={"/urun/" + product.slug} onClick={() => setOpen(false)} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F7F7F7]">
                    <Image src={product.image} alt={product.title} fill unoptimized sizes="80px" className="object-contain p-1" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] text-[#888]">{product.storeName}</p>
                        <p className="mt-1 line-clamp-2 text-[13px] font-semibold text-[#333]">{product.title}</p>
                        <p className="mt-1 text-[10px] text-[#888]">{variant.title}</p>
                      </div>
                      <button onClick={() => remove(item.productId, item.variantId)} aria-label="Ürünü kaldır" className="h-8 w-8 shrink-0 rounded-full text-[#999] transition hover:bg-[#F4F4F4] hover:text-[#555]">
                        <Trash2 size={15} className="mx-auto" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                      <div className="flex h-8 items-center overflow-hidden rounded-full border border-[#E9E9E9] bg-white/80">
                        <button onClick={() => quantity(item.productId, item.variantId, item.quantity - 1)} aria-label="Adedi azalt" className="h-full w-8"><Minus size={12} className="mx-auto" /></button>
                        <span className="min-w-6 text-center text-xs font-bold">{item.quantity}</span>
                        <button onClick={() => quantity(item.productId, item.variantId, item.quantity + 1)} aria-label="Adedi artır" className="h-full w-8"><Plus size={12} className="mx-auto" /></button>
                      </div>
                      <b className="text-sm text-[#E8751C]">{money(product.price * item.quantity)}</b>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {rows.length > 0 && (
          <footer className="shrink-0 border-t border-white/80 bg-white/65 px-4 pt-4 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xl sm:px-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-[#777]">Ara toplam</span>
              <b className="text-xl font-extrabold text-[#E8751C]">{money(total)}</b>
            </div>
            <Link href="/odeme" onClick={() => setOpen(false)} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F27A1A] text-sm font-extrabold text-white shadow-lg shadow-orange-500/20 transition active:scale-[.99]">
              Siparişi tamamla <ArrowRight size={17} />
            </Link>
            <button onClick={() => setOpen(false)} className="mt-2 w-full py-2 text-xs font-semibold text-[#777]">Alışverişe devam et</button>
          </footer>
        )}
      </aside>
    </div>
  );
}
