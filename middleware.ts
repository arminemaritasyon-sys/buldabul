import {NextRequest,NextResponse} from "next/server";
const cleanHost=(v:string|null)=> (v||"").toLowerCase().split(":")[0];
const ext=/\.[a-z0-9]{1,8}$/i;
export function middleware(req:NextRequest){const url=req.nextUrl.clone(),path=url.pathname,host=cleanHost(req.headers.get("host"));const configured=(process.env.SELLER_HOST||process.env.NEXT_PUBLIC_SELLER_ORIGIN||"").replace(/^https?:\/\//,"").split("/")[0];const sellerHost=cleanHost(configured);const excluded=path.startsWith("/_next")||path.startsWith("/api")||path==="/favicon.ico"||ext.test(path);
 if(sellerHost&&host===sellerHost){if(excluded){const r=NextResponse.next();r.headers.set("X-Robots-Tag","noindex, nofollow");return r;}if(path==="/satici"||path.startsWith("/satici/")){const target=path==="/satici"?"/":path.slice(7)||"/";url.pathname=target;const r=NextResponse.redirect(url,308);r.headers.set("X-Robots-Tag","noindex, nofollow");return r}url.pathname=path==="/"?"/satici":"/satici"+path;const r=NextResponse.rewrite(url);r.headers.set("X-Robots-Tag","noindex, nofollow");return r}
 const sellerOrigin=process.env.NEXT_PUBLIC_SELLER_ORIGIN;if(process.env.NODE_ENV==="production"&&sellerOrigin&&(path==="/satici"||path.startsWith("/satici/"))){const dest=new URL(path.slice(7)||"/",sellerOrigin);dest.search=url.search;return NextResponse.redirect(dest,308)}
 const r=NextResponse.next();if(path==="/satici"||path.startsWith("/satici/"))r.headers.set("Cache-Control","private, no-store, no-cache, max-age=0, must-revalidate");return r}
export const config={matcher:["/((?!api/seller-media).*)"]};
