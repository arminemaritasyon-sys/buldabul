import {formatTL} from "../../data/cartMath";
export function parseMoneyToKurus(input:string|number):number|null{if(typeof input==="number")return Number.isFinite(input)?Math.round(input*100):null;let s=input.trim().replace(/\s|₺/g,"");if(!s)return null;if(s.includes(",")&&s.includes(".")){s=s.replace(/\./g,"").replace(",",".")}else if(s.includes(",")){s=s.replace(",",".")}const n=Number(s);return Number.isFinite(n)?Math.round((n+Number.EPSILON)*100):null}
export function formatProductMoney(kurus:number):string{return formatTL(kurus)}
export function formatMoneyInput(kurus:number):string{return (kurus/100).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})}
