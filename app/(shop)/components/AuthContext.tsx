"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authClient } from "../../../lib/auth-client";
import type { AuthUser, RegisterData } from "./authMock";

export type DrawerUser = { name: string; ad?: string; avatar: string; soyad?: string; email?: string; telefon?: string; id?: string };
export type AccountUser = AuthUser & DrawerUser & { dogumTarihi?: string | null; cinsiyet?: "kadin" | "erkek" | null };
type ContactType = "email" | "phone";
type AuthStatus = "loading" | "authenticated" | "guest";
type AuthValue = {
  status: AuthStatus; isLoggedIn: boolean; user: AccountUser | null;
  setMockUser: (user: DrawerUser | null) => void;
  login: (identifier: string, password: string) => Promise<AuthUser>;
  startRegister: (data: RegisterData) => Promise<void>;
  verifyOtp: (code: string) => Promise<AuthUser>;
  resetPassword: (identifier: string, newPassword?: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resetPasswordWithOtp: (email: string, otp: string, password: string) => Promise<void>;
  socialLogin: (provider: "google" | "apple") => Promise<AuthUser>;
  logout: () => Promise<void>;
  updateProfile: (partial: Partial<Pick<AccountUser, "ad" | "soyad" | "dogumTarihi" | "cinsiyet">> & { avatar?: string | null }) => Promise<void>;
  requestContactChange: (input: { type: ContactType; value: string }) => Promise<void>;
  confirmContactChange: (code: string) => Promise<void>;
  changePassword: (current: string, next: string) => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
};
const fail = (code: string) => Object.assign(new Error(code), { code });
const C = createContext<AuthValue>({
  status: "loading", isLoggedIn: false, user: null, setMockUser: () => {},
  login: async () => { throw fail("NETWORK"); }, startRegister: async () => {}, verifyOtp: async () => { throw fail("NETWORK"); },
  resetPassword: async () => {}, requestPasswordReset: async () => {}, resetPasswordWithOtp: async () => {}, socialLogin: async () => { throw fail("NETWORK"); }, logout: async () => {},
  updateProfile: async () => {}, requestContactChange: async () => {}, confirmContactChange: async () => {},
  changePassword: async () => {}, deleteAccount: async () => {}
});

type NeonUser = { id: string; name?: string; email?: string; image?: string | null };
type CustomerProfile = { name?: string; phone?: string; avatar?: string };
async function token() {
  const result: any = await authClient.token();
  const value = result?.data?.token;
  if (!value) throw fail("UNAUTHENTICATED");
  return String(value);
}
async function profileRequest(body?: Record<string, unknown>): Promise<CustomerProfile> {
  const jwt = await token();
  const response = await fetch("/api/customer/profile", {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Bearer " + jwt, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store"
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw fail(result.error || "NETWORK");
  return result.profile || {};
}
function mapUser(user: NeonUser, profile: CustomerProfile = {}): AccountUser {
  const name = String(profile.name || user.name || "").trim();
  const parts = name.split(/\s+/).filter(Boolean);
  return {
    id: user.id, ad: parts[0] || "", soyad: parts.slice(1).join(" "), name,
    email: user.email || "", telefon: profile.phone || "", avatar: profile.avatar || user.image || "",
    marketingEmail: false, marketingSms: false, dogumTarihi: null, cinsiyet: null
  };
}
function errorFrom(result: any): never {
  const message = String(result?.error?.message || result?.error?.code || "NETWORK").toUpperCase();
  if (message.includes("EMAIL") && (message.includes("EXISTS") || message.includes("TAKEN"))) throw fail("EMAIL_EXISTS");
  if (message.includes("INVALID") || message.includes("CREDENTIAL")) throw fail("INVALID_CREDENTIALS");
  if (message.includes("OTP") || message.includes("VERIFICATION")) throw fail("OTP_INVALID");
  throw fail("NETWORK");
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const sessionState = authClient.useSession();
  const neonUser = sessionState.data?.user as NeonUser | undefined;
  const [profile, setProfile] = useState<CustomerProfile>({});
  useEffect(() => {
    let live = true;
    if (!neonUser?.id) { setProfile({}); return; }
    profileRequest().then(value => { if (live) setProfile(value); }).catch(() => { if (live) setProfile({}); });
    return () => { live = false; };
  }, [neonUser?.id]);
  const user = neonUser ? mapUser(neonUser, profile) : null;
  const status: AuthStatus = sessionState.isPending ? "loading" : user ? "authenticated" : "guest";

  const value = useMemo<AuthValue>(() => ({
    status, isLoggedIn: status === "authenticated", user,
    setMockUser: () => {},
    login: async (identifier, password) => {
      const email = identifier.trim().toLowerCase();
      if (!email.includes("@")) throw fail("INVALID_CREDENTIALS");
      const result: any = await authClient.signIn.email({ email, password });
      if (result?.error) errorFrom(result);
      const session = await authClient.getSession();
      const signedIn = session.data?.user as NeonUser | undefined;
      if (!signedIn) throw fail("INVALID_CREDENTIALS");
      let p: CustomerProfile = {};
      try { p = await profileRequest(); } catch {}
      return mapUser(signedIn, p);
    },
    startRegister: async (data) => {
      const name = data.adSoyad.trim();
      const result: any = await authClient.signUp.email({ name, email: data.email.trim().toLowerCase(), password: data.password });
      if (result?.error) errorFrom(result);
      try { sessionStorage.setItem("buldabul_neon_pending_profile", JSON.stringify({ name, email: data.email.trim().toLowerCase(), phone: data.telefon, marketing: data.marketing })); } catch {}
    },
    verifyOtp: async (code) => {
      let pending: { name: string; email: string; phone: string; marketing: boolean } | null = null;
      try { pending = JSON.parse(sessionStorage.getItem("buldabul_neon_pending_profile") || "null"); } catch {}
      const currentEmail = String((sessionState.data?.user as NeonUser | undefined)?.email || "");
      const email = currentEmail || pending?.email || "";
      if (!email) throw fail("NETWORK");
      const result: any = await authClient.emailOtp.verifyEmail({ email, otp: code });
      if (result?.error) errorFrom(result);
      const session = await authClient.getSession();
      const signedIn = session.data?.user as NeonUser | undefined;
      if (!signedIn) throw fail("NETWORK");
      const p = await profileRequest({ name: pending?.name || signedIn.name || "", phone: pending?.phone || "" });
      try { sessionStorage.removeItem("buldabul_neon_pending_profile"); } catch {}
      return mapUser(signedIn, p);
    },
    resetPassword: async (identifier) => {
      const result: any = await authClient.requestPasswordReset({ email: identifier.trim().toLowerCase(), redirectTo: window.location.origin + "/sifre-sifirla" });
      if (result?.error) errorFrom(result);
    },
    requestPasswordReset: async (email) => {
      const result: any = await authClient.emailOtp.sendVerificationOtp({ email: email.trim().toLowerCase(), type: "forget-password" });
      if (result?.error) errorFrom(result);
    },
    resetPasswordWithOtp: async (email, otp, password) => {
      const result: any = await authClient.emailOtp.resetPassword({ email: email.trim().toLowerCase(), otp, password });
      if (result?.error) errorFrom(result);
    },
    socialLogin: async (provider) => {
      const result: any = await authClient.signIn.social({ provider, callbackURL: window.location.origin });
      if (result?.error) errorFrom(result);
      throw fail("NETWORK");
    },
    logout: async () => { const result: any = await authClient.signOut(); if (result?.error) errorFrom(result); setProfile({}); },
    updateProfile: async (partial) => {
      const nextName = [partial.ad ?? user?.ad, partial.soyad ?? user?.soyad].filter(Boolean).join(" ").trim();
      await profileRequest({ name: nextName || user?.name || "", phone: user?.telefon || "", avatar: partial.avatar === undefined ? user?.avatar || "" : partial.avatar });
    },
    requestContactChange: async ({ type, value }) => {
      if (type === "phone") await profileRequest({ name: user?.name || "", phone: value.replace(/\D/g, ""), avatar: user?.avatar || "" });
      else throw fail("NETWORK");
    },
    confirmContactChange: async () => { throw fail("NETWORK"); },
    changePassword: async (current, next) => {
      const result: any = await authClient.changePassword({ currentPassword: current, newPassword: next, revokeOtherSessions: true });
      if (result?.error) errorFrom(result);
    },
    deleteAccount: async () => { throw fail("NETWORK"); }
  }), [status, user]);

  return <C.Provider value={value}>{children}</C.Provider>;
}
export const useMockAuth = () => useContext(C);
