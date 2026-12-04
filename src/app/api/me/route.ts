import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { auth } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

type JsonRecord = Record<string, unknown>;
const isRecord = (value: unknown): value is JsonRecord => typeof value === "object" && value !== null && !Array.isArray(value);

export async function GET() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Oturum açmanız gerekiyor." }, { status: 401 });

  const email = user.email ?? "";
  const fallbackName = user.name || email.split("@")[0] || "Kullanıcı";
  const usernameBase = (fallbackName.toLocaleLowerCase("tr").replace(/[^a-z0-9]+/g, "").slice(0, 14) || "kullanici") + user.id.slice(-4);
  await sql`
    INSERT INTO public.profiles (id, display_name, username, avatar_url)
    VALUES (${user.id}, ${fallbackName}, ${usernameBase}, ${user.image ?? null})
    ON CONFLICT (id) DO UPDATE SET
      display_name = COALESCE(public.profiles.display_name, EXCLUDED.display_name),
      avatar_url = COALESCE(public.profiles.avatar_url, EXCLUDED.avatar_url),
      updated_at = now()
  `;

  const rows = await sql`
    SELECT p.id, p.display_name AS "displayName", p.username, p.avatar_url AS "avatarUrl",
      p.bio, p.instagram_url AS "instagramUrl", p.tiktok_url AS "tiktokUrl",
      p.role, p.is_verified AS "isVerified",
      (SELECT count(*)::int FROM public.creator_follows f WHERE f.creator_id = p.id) AS followers,
      (SELECT count(*)::int FROM public.creator_follows f WHERE f.follower_id = p.id) AS following,
      (SELECT count(*)::int FROM public.creator_videos v WHERE v.creator_id = p.id AND v.status = 'published') AS videos,
      (SELECT count(*)::int FROM public.products pr JOIN public.creator_stores s ON s.id = pr.store_id WHERE s.owner_id = p.id AND pr.status = 'active') AS products
    FROM public.profiles p WHERE p.id = ${user.id} LIMIT 1
  `;
  const videos = await sql`
    SELECT id::text AS id, video_url AS "videoUrl", poster_url AS "posterUrl", caption,
      view_count AS "viewCount", like_count AS "likeCount"
    FROM public.creator_videos
    WHERE creator_id = ${user.id} AND status = 'published'
    ORDER BY published_at DESC NULLS LAST, created_at DESC LIMIT 60
  `;
  const products = await sql`
    SELECT p.id::text AS id, p.slug, p.title, p.price::float8 AS price,
      (SELECT pm.url FROM public.product_media pm WHERE pm.product_id = p.id AND pm.media_type = 'image' ORDER BY pm.sort_order LIMIT 1) AS image
    FROM public.products p
    JOIN public.creator_stores s ON s.id = p.store_id AND s.owner_id = ${user.id}
    WHERE p.status = 'active'
    ORDER BY p.published_at DESC NULLS LAST, p.created_at DESC LIMIT 60
  `;
  return NextResponse.json({ user: { id: user.id, name: user.name, email }, profile: rows[0], videos, products });
}

export async function PATCH(request: Request) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Oturum süreniz dolmuş. Yeniden giriş yapın." }, { status: 401 });
  let parsed: unknown;
  try { parsed = await request.json(); } catch { return NextResponse.json({ error: "Gönderilen bilgiler okunamadı." }, { status: 400 }); }
  const body = isRecord(parsed) ? parsed : {};

  const displayName = typeof body.displayName === "string" ? body.displayName.trim().slice(0, 60) : null;
  const username = typeof body.username === "string" ? body.username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 24) : null;
  const bio = typeof body.bio === "string" ? body.bio.trim().slice(0, 160) : null;
  const instagramUrl = typeof body.instagramUrl === "string" ? body.instagramUrl.trim().slice(0, 200) : null;
  const tiktokUrl = typeof body.tiktokUrl === "string" ? body.tiktokUrl.trim().slice(0, 200) : null;
  const avatarProvided = Object.prototype.hasOwnProperty.call(body, "avatarUrl");
  const avatarUrl = typeof body.avatarUrl === "string" ? body.avatarUrl : body.avatarUrl === null ? null : undefined;
  if (avatarProvided && avatarUrl === undefined) return NextResponse.json({ error: "Profil fotoğrafı geçersiz." }, { status: 400 });
  if (avatarUrl && (avatarUrl.length > 120000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(avatarUrl))) {
    return NextResponse.json({ error: "Fotoğraf biçimi desteklenmiyor. JPG, PNG veya WEBP kullanın." }, { status: 400 });
  }
  if (displayName !== null && displayName.length < 2) return NextResponse.json({ error: "Ad soyad en az 2 karakter olmalı." }, { status: 400 });
  if (username !== null && username.length < 3) return NextResponse.json({ error: "Kullanıcı adı en az 3 karakter olmalı." }, { status: 400 });
  for (const [label, value] of [["Instagram", instagramUrl], ["TikTok", tiktokUrl]] as const) {
    if (value) {
      try { const parsed = new URL(value); if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error(); }
      catch { return NextResponse.json({ error: label + " bağlantısı geçerli bir http/https adresi olmalı." }, { status: 400 }); }
    }
  }

  try {
    const rows = await sql`
      UPDATE public.profiles SET
        display_name = COALESCE(${displayName}, display_name),
        username = COALESCE(${username}, username),
        bio = COALESCE(${bio}, bio),
        instagram_url = COALESCE(${instagramUrl}, instagram_url),
        tiktok_url = COALESCE(${tiktokUrl}, tiktok_url),
        avatar_url = CASE WHEN ${avatarProvided} THEN ${avatarUrl ?? null} ELSE avatar_url END,
        updated_at = now()
      WHERE id = ${user.id}
      RETURNING id, display_name AS "displayName", username, avatar_url AS "avatarUrl",
        bio, instagram_url AS "instagramUrl", tiktok_url AS "tiktokUrl", role, is_verified AS "isVerified"
    `;
    return NextResponse.json({ profile: rows[0] });
  } catch (error: unknown) {
    if (isRecord(error) && error.code === "23505") return NextResponse.json({ error: "Bu kullanıcı adı zaten kullanılıyor." }, { status: 409 });
    console.error("[profile] update failed", error);
    return NextResponse.json({ error: "Profil kaydedilemedi. Lütfen tekrar deneyin." }, { status: 500 });
  }
}
