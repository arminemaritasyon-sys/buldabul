import {RESERVED_USERNAMES} from "./reservedUsernames";
export const cleanUsername=(v:string)=>v.toLocaleLowerCase("tr-TR").replace(/^@+/,"").replace(/[^a-z0-9._]/g,"").slice(0,30);
export function usernameState(v:string){const s=v.toLowerCase();if(RESERVED_USERNAMES.has(s))return "rezerve" as const;if(!/^[a-z0-9._]{2,30}$/.test(s)||s.startsWith(".")||s.endsWith(".")||s.includes(".."))return "gecersiz" as const;return "musait" as const}
export const validSocial=(v:string)=>!v||/^[A-Za-z0-9._]{1,30}$/.test(v);
export const extractSocial=(v:string)=>{const x=v.trim().replace(/^@/,"");if(/^https?:\/\//i.test(x)){try{const u=new URL(x);return u.pathname.split("/").filter(Boolean).at(-1)||""}catch{return ""}}return x};
export const validVkn=(v:string)=>{if(!/^\d{10}$/.test(v))return false;const d=v.split("").map(Number);let sum=0;for(let i=0;i<9;i++){const x=(d[i]+9-i)%10;const p=(x*2**(9-i))%9;sum+=p===0&&x!==0?9:p}return (10-sum%10)%10===d[9]};
export const validTckn=(v:string)=>{if(!/^[1-9]\d{10}$/.test(v))return false;const d=v.split("").map(Number);const odd=d[0]+d[2]+d[4]+d[6]+d[8],even=d[1]+d[3]+d[5]+d[7];return (odd*7-even)%10===d[9]&&(d.slice(0,10).reduce((a,b)=>a+b,0)%10)===d[10]};
export const validMersis=(v:string)=>/^\d{16}$/.test(v);
export const maskTax=(v:string)=>v.length>=4?v.slice(0,3)+"*****"+v.slice(-2):"••••••••••";
