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
