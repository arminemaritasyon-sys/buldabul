import { NextRequest, NextResponse } from "next/server";
import { authenticateCustomer, database } from "../../../../lib/customer-auth";

export const runtime = "nodejs";
const validId = (id: string) => !!id && id.length <= 128;

export async function GET(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    const db = database();
    const ids = (req.nextUrl.searchParams.get("videoIds") || req.nextUrl.searchParams.get("videoId") || "")
      .split(",").map(x => x.trim()).filter(validId).slice(0, 30);
    if (!ids.length) return NextResponse.json({ items: [] });
    const likes = await db`SELECT video_id, count(*)::int AS count FROM public.seller_video_likes WHERE video_id = ANY(${ids}::text[]) GROUP BY video_id`;
    const saves = await db`SELECT video_id, count(*)::int AS count FROM public.seller_video_saves WHERE video_id = ANY(${ids}::text[]) GROUP BY video_id`;
    const userLikes = user ? await db`SELECT video_id FROM public.seller_video_likes WHERE user_id = ${user.id} AND video_id = ANY(${ids}::text[])` : [];
    const userSaves = user ? await db`SELECT video_id FROM public.seller_video_saves WHERE user_id = ${user.id} AND video_id = ANY(${ids}::text[])` : [];
    const comments = await db`SELECT video_id, count(*)::int AS count FROM public.seller_video_comments WHERE status = 'published' AND video_id = ANY(${ids}::text[]) GROUP BY video_id`;
    const items = ids.map(videoId => ({
      videoId,
      likeCount: Number(likes.find(x => x.video_id === videoId)?.count || 0),
      saveCount: Number(saves.find(x => x.video_id === videoId)?.count || 0),
      commentCount: Number(comments.find(x => x.video_id === videoId)?.count || 0),
      liked: userLikes.some(x => x.video_id === videoId),
      saved: userSaves.some(x => x.video_id === videoId)
    }));
    if (ids.length === 1) {
      const rows = await db`
        SELECT c.id::text AS id, c.body, c.created_at, p.display_name, p.username, p.avatar_url
        FROM public.seller_video_comments c
        JOIN public.profiles p ON p.id = c.user_id
        WHERE c.video_id = ${ids[0]} AND c.status = 'published'
        ORDER BY c.created_at DESC LIMIT 100
      `;
      return NextResponse.json({ ...items[0], comments: rows });
    }
    return NextResponse.json({ items });
  } catch (error) {
    console.error("customer video interactions GET", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authenticateCustomer(req);
    if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    const body = await req.json();
    const videoId = String(body.videoId || "").trim();
    const action = String(body.action || "");
    if (!validId(videoId)) return NextResponse.json({ error: "INVALID_VIDEO" }, { status: 400 });
    const db = database();
    const exists = await db`SELECT id FROM public.seller_catalog_videos WHERE id = ${videoId} AND status = 'yayinda' LIMIT 1`;
    if (!exists[0]) return NextResponse.json({ error: "VIDEO_NOT_FOUND" }, { status: 404 });
    if (action === "like") await db`INSERT INTO public.seller_video_likes(video_id,user_id) VALUES (${videoId},${user.id}) ON CONFLICT DO NOTHING`;
    else if (action === "unlike") await db`DELETE FROM public.seller_video_likes WHERE video_id = ${videoId} AND user_id = ${user.id}`;
    else if (action === "save") await db`INSERT INTO public.seller_video_saves(video_id,user_id) VALUES (${videoId},${user.id}) ON CONFLICT DO NOTHING`;
    else if (action === "unsave") await db`DELETE FROM public.seller_video_saves WHERE video_id = ${videoId} AND user_id = ${user.id}`;
    else if (action === "comment") {
      const text = String(body.body || "").trim();
      if (!text || text.length > 2000) return NextResponse.json({ error: "INVALID_COMMENT" }, { status: 400 });
      await db`INSERT INTO public.seller_video_comments(video_id,user_id,body) VALUES (${videoId},${user.id},${text})`;
    } else return NextResponse.json({ error: "INVALID_ACTION" }, { status: 400 });
    const [likeRows, saveRows, commentRows, likedRows, savedRows] = await Promise.all([
      db`SELECT count(*)::int AS count FROM public.seller_video_likes WHERE video_id = ${videoId}`,
      db`SELECT count(*)::int AS count FROM public.seller_video_saves WHERE video_id = ${videoId}`,
      db`SELECT count(*)::int AS count FROM public.seller_video_comments WHERE video_id = ${videoId} AND status = 'published'`,
      db`SELECT 1 FROM public.seller_video_likes WHERE video_id = ${videoId} AND user_id = ${user.id}`,
      db`SELECT 1 FROM public.seller_video_saves WHERE video_id = ${videoId} AND user_id = ${user.id}`
    ]);
    return NextResponse.json({ videoId, likeCount: Number(likeRows[0]?.count || 0), saveCount: Number(saveRows[0]?.count || 0), commentCount: Number(commentRows[0]?.count || 0), liked: !!likedRows.length, saved: !!savedRows.length });
  } catch (error) {
    console.error("customer video interactions POST", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
