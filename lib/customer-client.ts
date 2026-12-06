"use client";
import { authClient } from "./auth-client";

export async function customerApi<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const auth: any = await authClient.token();
  const token = auth?.data?.token;
  if (!token) throw Object.assign(new Error("AUTH_REQUIRED"), { code: "AUTH_REQUIRED" });
  const headers = new Headers(init.headers);
  headers.set("Authorization", "Bearer " + token);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(path, { ...init, headers, cache: "no-store" });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(result.error || "CUSTOMER_API_ERROR"), { code: result.error || "CUSTOMER_API_ERROR", status: response.status });
  return result as T;
}
export const getSharedCart = () => customerApi<{ items: any[] }>("/api/customer/cart");
export const addSharedCartItem = (input: { productId: string; colorId?: string; size?: string; quantity?: number }) =>
  customerApi("/api/customer/cart", { method: "POST", body: JSON.stringify({ action: "add", ...input }) });
export const updateSharedCartItem = (input: { productId: string; colorId?: string; size?: string; quantity: number }) =>
  customerApi("/api/customer/cart", { method: "POST", body: JSON.stringify({ action: "quantity", ...input }) });
export const removeSharedCartItem = (input: { productId: string; colorId?: string; size?: string }) =>
  customerApi("/api/customer/cart", { method: "POST", body: JSON.stringify({ action: "remove", ...input }) });
export const getSharedFavorites = () => customerApi<{ items: any[] }>("/api/customer/favorites");
export const addSharedFavorite = (productId: string) =>
  customerApi("/api/customer/favorites", { method: "POST", body: JSON.stringify({ action: "add", productId }) });
export const toggleSharedFavorite = (productId: string) =>
  customerApi("/api/customer/favorites", { method: "POST", body: JSON.stringify({ action: "toggle", productId }) });

export type SharedAddress = { id: string; title: string; recipient_name: string; phone: string; city: string; district: string; neighborhood?: string | null; address_line: string; postal_code?: string | null; is_default: boolean; created_at: string };
export const getSharedAddresses = () => customerApi<{ items: SharedAddress[] }>("/api/customer/addresses");
export const createSharedAddress = (input: Omit<SharedAddress, "id" | "created_at">) =>
  customerApi<{ item: SharedAddress }>("/api/customer/addresses", { method: "POST", body: JSON.stringify({
    title: input.title, recipientName: input.recipient_name, phone: input.phone, city: input.city, district: input.district,
    neighborhood: input.neighborhood || "", addressLine: input.address_line, postalCode: input.postal_code || "", isDefault: input.is_default
  }) });
export const updateSharedAddress = (input: SharedAddress) =>
  customerApi<{ item: SharedAddress }>("/api/customer/addresses", { method: "PATCH", body: JSON.stringify({
    id: input.id, title: input.title, recipientName: input.recipient_name, phone: input.phone, city: input.city, district: input.district,
    neighborhood: input.neighborhood || "", addressLine: input.address_line, postalCode: input.postal_code || "", isDefault: input.is_default
  }) });
export const deleteSharedAddress = (id: string) =>
  customerApi("/api/customer/addresses?id=" + encodeURIComponent(id), { method: "DELETE" });

export type SharedOrder = { id: string; order_number: number; status: string; payment_status: string; subtotal: number; shipping_total: number; discount_total: number; grand_total: number; currency: string; customer_note?: string | null; created_at: string; address: Record<string, string | null>; items: Array<{ id: string; product_title: string; variant_title?: string | null; unit_price: number; quantity: number; line_total: number }> };
export const getSharedOrders = () => customerApi<{ items: SharedOrder[] }>("/api/customer/orders");

export type SharedNotificationPrefs = { priceDrop: boolean; backInStock: boolean; newVideo: boolean; marketingEmail: boolean; marketingSms: boolean; marketingUpdatedAt: string | null };
export const getSharedNotificationPrefs = () => customerApi<{ prefs: SharedNotificationPrefs }>("/api/customer/notification-preferences");
export const updateSharedNotificationPrefs = (prefs: Partial<SharedNotificationPrefs>) =>
  customerApi<{ prefs: SharedNotificationPrefs }>("/api/customer/notification-preferences", { method: "PUT", body: JSON.stringify(prefs) });

export type SharedVideoInteraction = { videoId: string; likeCount: number; saveCount: number; commentCount: number; liked: boolean; saved: boolean };
export type SharedVideoComment = { id: string; body: string; created_at: string; display_name?: string | null; username?: string | null; avatar_url?: string | null };
export const getSharedVideoInteractions = async (videoIds: string[]) => {
  const path = "/api/customer/video-interactions?videoIds=" + encodeURIComponent(videoIds.join(","));
  try { return await customerApi<{ items: SharedVideoInteraction[] }>(path); }
  catch { const response = await fetch(path, { cache: "no-store" }); if (!response.ok) throw new Error("VIDEO_INTERACTIONS_UNAVAILABLE"); return await response.json() as { items: SharedVideoInteraction[] }; }
};
export const getSharedVideoInteraction = async (videoId: string) => {
  const path = "/api/customer/video-interactions?videoId=" + encodeURIComponent(videoId);
  try { return await customerApi<SharedVideoInteraction & { comments: SharedVideoComment[] }>(path); }
  catch { const response = await fetch(path, { cache: "no-store" }); if (!response.ok) throw new Error("VIDEO_INTERACTIONS_UNAVAILABLE"); return await response.json() as SharedVideoInteraction & { comments: SharedVideoComment[] }; }
};
export const updateSharedVideoInteraction = (videoId: string, action: "like" | "unlike" | "save" | "unsave" | "comment", body?: string) =>
  customerApi<SharedVideoInteraction>("/api/customer/video-interactions", { method: "POST", body: JSON.stringify({ videoId, action, body }) });
