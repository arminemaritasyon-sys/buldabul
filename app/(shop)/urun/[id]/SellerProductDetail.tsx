"use client";

import { useState } from "react";
import { ArrowLeft, BadgeCheck, ShoppingCart } from "lucide-react";
import { addCartProduct } from "../../../../data/cartStore";

type P = {
  id: string;
  ad: string;
  marka?: string;
  fiyat: number;
  eskiFiyat?: number | null;
  aciklama?: string;
  gorseller?: { id: string }[];
  renkler?: { id: string; ad: string; hex: string }[];
  bedenler?: string[];
  stok?: { tip: "tek"; adet: number } | { tip: "matris"; hucreler: Record<string, number> };
  store: { name: string; handle: string; avatar?: string; verified?: boolean };
};

const mediaUrl = (id?: string, variant: "full" | "thumb" = "full") =>
  id ? "/api/seller-media?id=" + encodeURIComponent(id) + (variant === "thumb" ? "&variant=thumb" : "") : "";

const money = (n: number) =>
  ((n || 0) / 100).toLocaleString("tr-TR", { style: "currency", currency: "TRY" });

export default function SellerProductDetail({ product: p }: { product: P }) {
  const [image, setImage] = useState(0);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState(false);
  const stock =
    p.stok?.tip === "tek"
      ? p.stok.adet
      : p.stok?.tip === "matris"
        ? Object.values(p.stok.hucreler).reduce((a, b) => a + b, 0)
        : 0;
  const images = p.gorseller || [];
  const activeImage = images[image]?.id;

  const add = () => {
    const next = addCartProduct({
      id: Math.abs([...p.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)),
      productUrl: "/urun/" + p.id,
      seller: {
        id: p.store.handle,
        username: p.store.handle,
        name: p.store.name,
        avatar: p.store.avatar || "",
        influencer: false,
        verified: !!p.store.verified,
        shippingDays: "1-2 iş günü",
      },
      brand: p.marka || p.store.name,
      name: p.ad,
      image: activeImage ? mediaUrl(activeImage) : "",
      price: p.fiyat / 100,
      oldPrice: p.eskiFiyat ? p.eskiFiyat / 100 : undefined,
      quantity: qty,
      stock,
      freeShipping: false,
    });
    void next;
    setToast(true);
    window.setTimeout(() => setToast(false), 2200);
  };

  return (
    <main className="mx-auto w-full max-w-6xl overflow-x-clip px-4 pb-24 pt-4 sm:px-6 sm:pt-5">
      <a href="/" className="mb-4 inline-flex min-h-10 items-center gap-2 text-sm text-neutral-600">
        <ArrowLeft size={17} /> Alışverişe dön
      </a>

      <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
        <section className="min-w-0">
          <div className="relative mx-auto aspect-[4/5] w-full max-h-[620px] overflow-hidden rounded-2xl bg-neutral-50 sm:rounded-3xl">
            {activeImage && !brokenImages[activeImage] ? (
              <img
                key={activeImage}
                src={mediaUrl(activeImage)}
                alt={p.ad}
                fetchPriority="high"
                decoding="async"
                onError={() => setBrokenImages((v) => ({ ...v, [activeImage]: true }))}
                className="absolute inset-0 h-full w-full object-contain"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-neutral-400">
                {activeImage ? "Görsel şu anda yüklenemedi" : "Ürün görseli bulunmuyor"}
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-3 flex w-full gap-2 overflow-x-auto overscroll-x-contain pb-1" aria-label="Ürün görselleri">
              {images.map((x, i) => (
                <button
                  key={x.id}
                  type="button"
                  aria-label={`Ürün görseli ${i + 1}`}
                  aria-pressed={i === image}
                  onClick={() => setImage(i)}
                  className={
                    "relative h-[76px] w-[64px] shrink-0 overflow-hidden rounded-xl border-2 bg-neutral-50 sm:h-20 sm:w-[68px] " +
                    (i === image ? "border-orange-500" : "border-transparent")
                  }
                >
                  {!brokenImages["thumb-" + x.id] ? (
                    <img
                      src={mediaUrl(x.id, "thumb")}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      onError={() => setBrokenImages((v) => ({ ...v, ["thumb-" + x.id]: true }))}
                      className="absolute inset-0 h-full w-full object-contain"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-[10px] text-neutral-400">Görsel</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="min-w-0 py-1 md:py-2">
          <a
            href={"/magaza/" + p.store.handle}
            className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full bg-neutral-50 px-3 py-2 text-sm font-semibold"
          >
            {p.store.avatar ? (
              <img src={p.store.avatar} alt="" loading="lazy" decoding="async" className="h-8 w-8 shrink-0 rounded-full bg-neutral-200 object-cover" />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-xs font-bold text-neutral-600">
                {p.store.name.slice(0, 1).toLocaleUpperCase("tr-TR")}
              </span>
            )}
            <span className="truncate">{p.store.name}</span>
            {p.store.verified && <BadgeCheck size={16} className="shrink-0 text-orange-500" />}
          </a>

          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{p.marka || p.store.name}</p>
          <h1 className="mt-2 break-words text-xl font-bold leading-tight text-neutral-900 sm:text-2xl">{p.ad}</h1>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <b className="text-2xl">{money(p.fiyat)}</b>
            {p.eskiFiyat && p.eskiFiyat > p.fiyat && <del className="text-neutral-400">{money(p.eskiFiyat)}</del>}
          </div>

          {p.aciklama && <p className="mt-3 whitespace-pre-line break-words text-sm leading-6 text-neutral-600">{p.aciklama}</p>}

          {p.renkler?.length ? (
            <div className="mt-5">
              <b className="text-sm">Renk seçenekleri</b>
              <div className="mt-2 flex flex-wrap gap-2">
                {p.renkler.map((x) => (
                  <span key={x.id} title={x.ad} aria-label={x.ad} className="h-8 w-8 rounded-full border border-neutral-300" style={{ background: x.hex }} />
                ))}
              </div>
            </div>
          ) : null}

          {p.bedenler?.length ? (
            <div className="mt-5">
              <b className="text-sm">Bedenler</b>
              <div className="mt-2 flex flex-wrap gap-2">
                {p.bedenler.map((x) => <span key={x} className="rounded-lg border px-3 py-2 text-sm">{x}</span>)}
              </div>
            </div>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-sm text-neutral-600">{stock > 0 ? "Stokta" : "Stokta yok"}</span>
            <span className="break-words text-xs text-neutral-500">Satıcı: {p.store.name}</span>
          </div>

          <div className="mt-6 flex w-full min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex shrink-0 items-center rounded-xl border">
              <button type="button" aria-label="Adedi azalt" className="min-h-12 px-3 sm:px-4" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span className="min-w-8 text-center tabular-nums">{qty}</span>
              <button type="button" aria-label="Adedi artır" className="min-h-12 px-3 sm:px-4" onClick={() => setQty(Math.min(Math.max(stock, 1), qty + 1))}>+</button>
            </div>
            <button
              type="button"
              disabled={!stock}
              onClick={add}
              className="flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-[#f27a1a] px-3 py-3 font-semibold text-white disabled:opacity-40 sm:px-5"
            >
              <ShoppingCart size={18} className="shrink-0" />
              <span className="truncate">Sepete Ekle</span>
            </button>
          </div>
          {toast && <p role="status" className="mt-3 text-sm font-semibold text-green-700">Ürün sepete eklendi.</p>}
        </section>
      </div>
    </main>
  );
}
