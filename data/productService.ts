// Backend gelince sadece bu dosyalar değişir.
import {products} from "./mock";
import {discoverVideos} from "./discoverVideos";
import {cartMockProducts} from "./cartMock";
import {productDetailExtras,type ProductDetailExtra} from "./productDetailMock";
import {catalogProducts} from "./catalogMock";
export type DetailProduct={id:number;name:string;brand:string;price:number;oldPrice?:number;image:string;images:string[];description:string;features:{key:string;value:string}[];colors:ProductDetailExtra["colors"];sizes:string[];stock:number;rating:number;reviewCount:number;questionCount:number;seller:ProductDetailExtra["seller"];videos:number[];categoryPath:ProductDetailExtra["categoryPath"];freeShipping:boolean;delivery:string;price30?:number;reviewDistribution:Record<number,number>;sizeFit?:{small:number;true:number;large:number}};
const wait=()=>new Promise(r=>setTimeout(r,350));
const unsplash=(id:string)=>id.startsWith("http")?id:`https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=85`;
export async function getProductById(id:string|number):Promise<DetailProduct|null>{await wait();const n=Number(id);if(!Number.isInteger(n))return null;
const catalog=catalogProducts.find(p=>p.id===n);let base:any=products.find(p=>p.id===n);if(!base&&catalog)base={id:catalog.id,name:catalog.name,brand:catalog.brand,price:catalog.price,oldPrice:catalog.oldPrice,image:catalog.image,free:catalog.freeShipping,rating:String(catalog.rating),reviews:String(catalog.reviews)};let video=discoverVideos.find(v=>v.product.id===n);let cart=cartMockProducts.find(p=>p.id===n);
if(!base&&!video&&!cart)return null;
const p=video?.product;const c=cart;
const name=base?.name||p?.name||c?.name||"Ürün";const brand=base?.brand||p?.brand||c?.brand||"BULDABUL";
const price=Math.round((base?.price??p?.price??c?.price??0)*100);const old=base?.oldPrice??p?.oldPrice??c?.oldPrice;
const image=base?.image||p?.image||c?.image||"";
const extra=productDetailExtras[n]||{} as ProductDetailExtra;
const seller=extra.seller||{username:video?.influencer.username||c?.seller.username||catalog?.seller||"buldabul",name:video?.influencer.name||c?.seller.name||catalog?.sellerName||brand,avatar:video?.influencer.avatar||c?.seller.avatar||catalog?.avatar||"",influencer:!!(video?.influencer||c?.seller.influencer||catalog?.influencer),verified:!!(video?.influencer.verified||c?.seller.verified),followers:video?.influencer.followers||"",rating:9.4};
const discoverImages=p?.images||[];const gallery=extra.gallery||[image,...discoverImages.slice(1)];
return {id:n,name,brand,price,oldPrice:old?Math.round(old*100):undefined,image:unsplash(image),images:gallery.length?gallery.map(unsplash):[unsplash(image)],description:extra.description||`${name}, günlük kullanım için özenle seçilmiş kaliteli malzeme ve zamansız tasarımı bir araya getirir.`,features:extra.features||[{key:"Marka",value:brand},{key:"Kategori",value:extra.categoryPath?.[0]?.name||"Genel"}],colors:extra.colors||[],sizes:extra.sizes||[],stock:extra.stock??c?.stock??p?.stock??10,rating:extra.rating??Number(base?.rating||p?.rating||4.8),reviewCount:extra.reviewCount??Number(String(base?.reviews||p?.reviews||"0").replace(/\./g,"")) ,questionCount:extra.questionCount??0,seller,videos:extra.videos||discoverVideos.filter(v=>v.product.id===n).map(v=>v.id),categoryPath:extra.categoryPath||(catalog?[{name:catalog.category,slug:catalog.categorySlug},{name:catalog.subCategory,slug:catalog.subSlug}]:[{name:"Ürünler",slug:"urunler"}]),freeShipping:extra.freeShipping??!!(base?.free||c?.freeShipping||catalog?.freeShipping),delivery:extra.delivery||"2-3 iş günü",price30:extra.price30,reviewDistribution:{5:Math.round((extra.reviewCount||100)*.76),4:Math.round((extra.reviewCount||100)*.16),3:Math.round((extra.reviewCount||100)*.05),2:Math.round((extra.reviewCount||100)*.02),1:Math.round((extra.reviewCount||100)*.01)},sizeFit:n===101?{small:12,true:78,large:10}:undefined};}
export async function getSellerProducts(id:number){await wait();return (await Promise.all([...products.filter(p=>p.id!==id).slice(0,6).map(p=>getProductById(p.id))])).filter(Boolean) as DetailProduct[];}
export async function getSimilarProducts(id:number){await wait();return (await Promise.all(products.filter(p=>p.id!==id).slice(0,8).map(p=>getProductById(p.id)))).filter(Boolean) as DetailProduct[];}
export async function getProductVideos(id:number){await wait();return discoverVideos.filter(v=>v.product.id===id);}
