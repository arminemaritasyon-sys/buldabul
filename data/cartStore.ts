import type { CartProduct } from "./cartMock";

export const CART_STORAGE_KEY = "buldabul_cart_v1";
export const CART_UPDATED_EVENT = "buldabul:cart-updated";

export function readCart(): CartProduct[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    const value = raw ? JSON.parse(raw) : [];
    return Array.isArray(value) ? value.filter((x) => x && (typeof x.id === "number" || typeof x.id === "string") && x.seller && typeof x.name === "string") : [];
  } catch {
    return [];
  }
}

export function writeCart(items: CartProduct[], notify = true): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    if (notify) window.dispatchEvent(new Event(CART_UPDATED_EVENT));
  } catch {
    // Storage can be unavailable in private browsing or when quota is exceeded.
  }
}

export function cartCount(items: CartProduct[]): number {
  return items.reduce((sum, item) => sum + Math.max(0, Number(item.quantity) || 0), 0);
}

export function addCartProduct(item: CartProduct): CartProduct[] {
  const current = readCart();
  const index = current.findIndex((x) => x.id === item.id && x.seller.id === item.seller.id && (x.color || "") === (item.color || "") && (x.size || "") === (item.size || ""));
  let next: CartProduct[];
  if (index >= 0) {
    next = current.map((x, i) => i === index ? { ...x, quantity: Math.min(x.stock || 99, x.quantity + item.quantity) } : x);
  } else {
    next = [...current, item];
  }
  writeCart(next);
  return next;
}

export function removeCartProduct(id: number|string, sellerId?: string): CartProduct[] {
  const next = readCart().filter((item) => !(item.id === id && (!sellerId || item.seller.id === sellerId)));
  writeCart(next);
  return next;
}
