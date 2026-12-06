export type CartSeller = { id:string; username:string; name:string; avatar:string; influencer:boolean; verified:boolean; shippingDays:string };
export type CartProduct = { id:number; seller:CartSeller; brand:string; name:string; image:string; price:number; oldPrice?:number; quantity:number; stock:number; productUrl?:string; serverProductId?:string; serverColorId?:string; size?:string; color?:string; discoverVideoId?:number; freeShipping?:boolean; priceWas?:number; priceNow?:number };
export const FREE_SHIPPING_THRESHOLD = 500;
export const COUPONS = { BULDABUL10:{type:"percent",value:10,max:15000,min:0}, HOSGELDIN:{type:"fixed",value:5000,max:5000,min:30000} } as const;
const elif:CartSeller={id:"elifmoda",username:"elifmoda",name:"Elif Moda",avatar:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",influencer:true,verified:true,shippingDays:"2-3 iş günü"};
const deniz:CartSeller={id:"denizhome",username:"denizhome",name:"Deniz Home",avatar:"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100",influencer:true,verified:true,shippingDays:"2-3 iş günü"};
const brand:CartSeller={id:"soundup",username:"soundup",name:"SoundUp Resmi Mağaza",avatar:"https://images.unsplash.com/photo-1498049794561-7780e7231661?w=100",influencer:false,verified:false,shippingDays:"1-3 iş günü"};
const home:CartSeller={id:"homeline",username:"homeline",name:"HomeLine",avatar:"https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=100",influencer:false,verified:false,shippingDays:"2-4 iş günü"};
export const cartMockProducts:CartProduct[]=[
{id:101,seller:elif,brand:"ELIF STUDIO",name:"Oversize pamuklu basic tişört",image:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=500",price:449,oldPrice:599,quantity:2,stock:5,color:"Siyah",size:"M",discoverVideoId:1},
{id:108,seller:elif,brand:"ELIF STUDIO",name:"Keten görünümlü günlük gömlek",image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500",price:699,oldPrice:899,quantity:1,stock:8,color:"Krem",size:"S",discoverVideoId:8},
{id:104,seller:deniz,brand:"DENİZ HOME",name:"Minimal dekoratif vazo",image:"https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=500",price:599,oldPrice:799,quantity:1,stock:3,priceWas:649,priceNow:599},
{id:106,seller:brand,brand:"SOUNDUP",name:"Kablosuz bluetooth kulaklık",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",price:799,oldPrice:1099,quantity:1,stock:12,freeShipping:true},
{id:115,seller:home,brand:"HOMELINE",name:"Dekoratif masa lambası",image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500",price:899,oldPrice:1199,quantity:1,stock:0}
];
