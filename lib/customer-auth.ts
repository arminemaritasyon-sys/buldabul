import { neon } from "@neondatabase/serverless";
import { createRemoteJWKSet, jwtVerify } from "jose";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
const sql = () => {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL_MISSING");
  return neon(process.env.DATABASE_URL);
};
const JWKS_URL = process.env.NEON_AUTH_JWKS_URL || "https://ep-late-frog-bbyur7s2.neonauth.c-15.us-east-1.aws.neon.tech/neondb/auth/.well-known/jwks.json";
let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

export type CustomerIdentity = { id: string; name: string; email: string };

export async function authenticateCustomer(req: NextRequest): Promise<CustomerIdentity | null> {
  const authorization = req.headers.get("authorization") || "";
  const match = /^Bearer\s+(.+)$/i.exec(authorization);
  if (!match) return null;
  try {
    jwks ||= createRemoteJWKSet(new URL(JWKS_URL));
    const { payload } = await jwtVerify(match[1], jwks);
    const id = String(payload.sub || "");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return null;
    const db = sql();
    const rows = await db`SELECT id::text AS id, name, email FROM neon_auth."user" WHERE id = ${id}::uuid LIMIT 1`;
    if (!rows[0]) return null;
    const identity = { id: String(rows[0].id), name: String(rows[0].name || ""), email: String(rows[0].email || "") };
    await db`INSERT INTO public.profiles(id, display_name, role) VALUES (${identity.id}, ${identity.name}, 'customer') ON CONFLICT (id) DO NOTHING`;
    return identity;
  } catch {
    return null;
  }
}

export async function customerCartId(userId: string): Promise<string> {
  const db = sql();
  const rows = await db`INSERT INTO public.carts(user_id) VALUES (${userId}) ON CONFLICT (user_id) DO UPDATE SET updated_at = now() RETURNING id::text AS id`;
  if (!rows[0]?.id) throw new Error("CART_CREATE_FAILED");
  return String(rows[0].id);
}

export function database() { return sql(); }
