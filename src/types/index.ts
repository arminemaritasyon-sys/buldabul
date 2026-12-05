export type Seller={id:string;name:string;handle:string;avatar:string;cover:string;bio:string;followers:string;category:string;rating:number};
export type Category={id:string;name:string;slug:string};
export type Review={id:string;author:string;rating:number;title:string;body:string};
export type Variant={id:string;color:string;size:string;stock:number};
export type ProductSource="creator"|"mock"|"merchant_feed"|"affiliate_feed";
export type Product={id:string;slug:string;title:string;description:string;sellerId:string;sellerName?:string;sellerHandle?:string;sellerAvatar?:string;category:string;price:number;oldPrice?:number;rating:number;reviewCount:number;image:string;badge?:string;variants:Variant[];reviews:Review[];sold:number;merchantName:string;merchantUrl:string;source:ProductSource;sourceUpdatedAt:string;availability:"unknown"|"in_stock"|"out_of_stock"};
export type CartItem={productId:string;variantId:string;quantity:number};
export type Order={id:string;items:CartItem[];total:number;status:string};
