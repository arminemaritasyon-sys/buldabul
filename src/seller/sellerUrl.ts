const clean=(p:string)=>{const x=p.startsWith("/")?p:"/"+p;return x==="/satici"||x.startsWith("/satici/")?x.slice(7)||"/":x};
const origin=(v?:string)=>v?.trim().replace(/\/$/,"")||"";
export function sellerHref(path:string){const p=clean(path);const base=origin(process.env.NEXT_PUBLIC_SELLER_ORIGIN);return base?base+(p==="/"?"":p):"/satici"+(p==="/"?"":p)}
export function mainHref(path:string){const p=path.startsWith("/")?path:"/"+path;const base=origin(process.env.NEXT_PUBLIC_MAIN_ORIGIN);return base?base+p:p}
export function sellerHost(){const raw=process.env.SELLER_HOST||process.env.NEXT_PUBLIC_SELLER_ORIGIN||"";try{return new URL(raw.includes("://")?raw:"https://"+raw).host.toLowerCase()}catch{return raw.toLowerCase().replace(/:\d+$/,"")}}
