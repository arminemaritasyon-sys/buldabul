import type {NextConfig} from "next";
const seller=process.env.SELLER_PORTAL==="true";
const sellerUrl=(process.env.SELLER_PORTAL_URL||"https://buldabul-satici-production.up.railway.app").replace(/\/$/,"");
const config:NextConfig={
 images:{remotePatterns:[{protocol:"https",hostname:"picsum.photos"}]},
 async rewrites(){return[{source:"/@:handle",destination:"/magaza/:handle"}]},
 async redirects(){
  if(seller)return[{source:"/",destination:"/satis-yap",permanent:false}];
  return [
   {source:"/satis-yap",destination:sellerUrl+"/satis-yap",permanent:false},
   {source:"/satis-yap/:path*",destination:sellerUrl+"/satis-yap/:path*",permanent:false},
   {source:"/satici-urunler",destination:sellerUrl+"/satici-urunler",permanent:false},
   {source:"/satici-urunler/:path*",destination:sellerUrl+"/satici-urunler/:path*",permanent:false},
   {source:"/satici-siparisler",destination:sellerUrl+"/satici-siparisler",permanent:false}
  ];
 }
};
export default config;
