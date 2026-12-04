import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

function decodeMeta(value: string) {
  return value.replace(/&amp;/g, "&").replace(/&#038;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
}

export async function POST() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Instagram fotoğrafını almak için giriş yapmalısın." }, { status: 401 });

  const rows = await sql`SELECT instagram_url AS "instagramUrl" FROM public.profiles WHERE id = ${user.id} LIMIT 1`;
  const raw = rows[0]?.instagramUrl;
  if (!raw) return NextResponse.json({ error: "Önce profil düzenlemeden Instagram bağlantını kaydet." }, { status: 400 });

  let profileUrl: URL;
  try { profileUrl = new URL(raw); } catch { return NextResponse.json({ error: "Instagram bağlantısı geçerli değil." }, { status: 400 }); }
  if (!["instagram.com", "www.instagram.com"].includes(profileUrl.hostname) || profileUrl.protocol !== "https:") {
    return NextResponse.json({ error: "Yalnızca instagram.com profil bağlantısı kullanılabilir." }, { status: 400 });
  }

  try {
    const response = await fetch(profileUrl.origin + profileUrl.pathname, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; BuldabulProfile/1.0)",
        "Accept": "text/html,application/xhtml+xml"
      },
      redirect: "follow",
      signal: AbortSignal.timeout(9000),
      cache: "no-store"
    });
    const finalUrl = new URL(response.url);
    if (!["instagram.com", "www.instagram.com"].includes(finalUrl.hostname)) {
      return NextResponse.json({ error: "Instagram bu profil bağlantısını doğrulayamadı." }, { status: 422 });
    }
    if (!response.ok) throw new Error("Instagram profil sayfasına erişilemedi.");
    const html = await response.text();
    const candidates = [
      /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
      /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
      /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i
    ];
    let imageUrl = "";
    for (const pattern of candidates) {
      const match = html.match(pattern);
      if (match?.[1]) { imageUrl = decodeMeta(match[1]); break; }
    }
    if (!imageUrl) {
      return NextResponse.json({ error: "Instagram bu hesabın profil fotoğrafını paylaşmadı. Hesap gizli olabilir; telefonundan fotoğraf yükleyebilirsin." }, { status: 422 });
    }
    const image = new URL(imageUrl);
    if (image.protocol !== "https:" || !/(^|\.)cdninstagram\.com$|(^|\.)fbcdn\.net$/.test(image.hostname)) {
      return NextResponse.json({ error: "Instagram profil fotoğrafı güvenli biçimde alınamadı." }, { status: 422 });
    }
    const photoResponse = await fetch(image.toString(), { signal: AbortSignal.timeout(9000), cache: "no-store" });
    if (!photoResponse.ok) throw new Error("Instagram profil fotoğrafı indirilemedi.");
    const contentType = photoResponse.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) throw new Error("Instagram geçerli bir fotoğraf döndürmedi.");
    const bytes = Buffer.from(await photoResponse.arrayBuffer());
    if (bytes.length > 3 * 1024 * 1024) throw new Error("Instagram fotoğrafı çok büyük.");
    return NextResponse.json({ imageDataUrl: `data:${contentType};base64,${bytes.toString("base64")}` });
  } catch (error) {
    console.error("[profile] Instagram avatar import failed", error);
    return NextResponse.json({ error: "Instagram fotoğrafına şu anda erişilemiyor. Profilin herkese açık olduğundan emin ol veya telefonundan fotoğraf yükle." }, { status: 502 });
  }
}
