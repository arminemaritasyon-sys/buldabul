// Backend gelince sadece bu dosyalar değişir.
export function normalizeStoreUsername(value:string){let v=value;try{v=decodeURIComponent(v)}catch{return ""}return v.replace(/^@/,"").toLocaleLowerCase("en-US")}
export const validStoreUsername=(v:string)=>/^[a-z0-9._-]{2,50}$/.test(v);
export function safeSocial(value?:string){return value&&/^[A-Za-z0-9._]{1,30}$/.test(value)?value:null}
export function socialHref(type:"instagram"|"tiktok"|"youtube",value:string){const k=safeSocial(value);if(!k)return null;if(type==="instagram")return "https://instagram.com/"+k;if(type==="tiktok")return "https://www.tiktok.com/@"+k;return "https://youtube.com/@"+k}
export function formatStoreCount(n:number){if(n>=1000000)return (n/1000000).toLocaleString("tr-TR",{maximumFractionDigits:1})+" Mn";if(n>=1000)return (n/1000).toLocaleString("tr-TR",{maximumFractionDigits:1})+" B";return Math.max(0,n).toLocaleString("tr-TR")}
export function formatStoreDate(v:string){const d=new Date(v);return Number.isNaN(d.getTime())?"":new Intl.DateTimeFormat("tr-TR",{month:"long",year:"numeric"}).format(d)}
export function storeCoverGradient(username:string){let h=0;for(let i=0;i<username.length;i++)h=(h*31+username.charCodeAt(i))|0;const a=24+Math.abs(h)%22,b=28+Math.abs(h>>3)%22;return "linear-gradient(125deg,hsl("+a+" 24% 91%),hsl("+(b+18)+" 34% 83%))"}
export function formatStoreRating(v:number){return v.toLocaleString("tr-TR",{minimumFractionDigits:1,maximumFractionDigits:1})}
