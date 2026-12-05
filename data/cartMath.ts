import { FREE_SHIPPING_THRESHOLD, COUPONS } from "./cartMock";
export type CouponCode = keyof typeof COUPONS;
export const toKurus=(value:number)=>Math.round(value*100);
export const formatTL=(kurus:number)=> (kurus/100).toLocaleString("tr-TR",{style:"currency",currency:"TRY"});
export function cartTotals(items:{price:number;oldPrice?:number;quantity:number;stock:number;selected?:boolean}[],coupon:CouponCode|null){
 const eligible=items.filter(i=>i.selected!==false&&i.stock>0);
 const subtotal=eligible.reduce((s,i)=>s+toKurus(i.price)*i.quantity,0);
 const oldTotal=eligible.reduce((s,i)=>s+toKurus(i.oldPrice??i.price)*i.quantity,0);
 const productDiscount=Math.max(0,oldTotal-subtotal);
 let couponDiscount=0;
 if(coupon){const c=COUPONS[coupon];couponDiscount=c.type==="percent"?Math.min(Math.round(subtotal*c.value/100),c.max):c.value;}
 couponDiscount=Math.min(couponDiscount,subtotal);
 const shipping=subtotal>=toKurus(FREE_SHIPPING_THRESHOLD)?0:4990;
 return {subtotal,productDiscount,couponDiscount,shipping,total:Math.max(0,subtotal-couponDiscount+shipping),count:eligible.reduce((s,i)=>s+i.quantity,0),threshold:toKurus(FREE_SHIPPING_THRESHOLD)};
}
