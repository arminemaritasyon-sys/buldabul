// Backend/arama motoru gelince sadece bu dosyalar değişir.
import {catalogProducts,categoryTree,type CatalogProduct} from "./catalogMock";import {normalizeTr} from "./searchUtils";import {collectionMap} from "./collectionMap";import type {ListingParams} from "./listingParams";
const wait=(n=380)=>new Promise(r=>setTimeout(r,n));
export async function searchProducts(p:ListingParams,satici?:string){
if(typeof window!=="undefined"){
 const params=new URLSearchParams({q:p.q||"",category:p.category||"",sort:p.sort||"",page:String(p.page||1)});
 p.brand.forEach(x=>params.append("brand",x));p.size.forEach(x=>params.append("size",x));p.color.forEach(x=>params.append("color",x));
 if(p.min!==undefined)params.set("min",String(p.min));if(p.max!==undefined)params.set("max",String(p.max));
 if(p.kargo)params.set("kargo","1");if(p.indirim)params.set("indirim","1");if(p.video)params.set("video","1");if(p.fenomen)params.set("fenomen","1");
 if(satici)params.set("seller",satici);
 const response=await fetch("/api/public/catalog?"+params.toString(),{cache:"no-store"});
 if(!response.ok)throw new Error("CATALOG_UNAVAILABLE");
 return await response.json() as {urunler:CatalogProduct[];toplam:number;sayfaSayisi:number};
}
await wait();const seller=satici?.trim().toLocaleLowerCase("tr-TR");let items=catalogProducts.filter(x=>{const text=normalizeTr([x.name,x.brand,x.category,x.seller].join(" "));return(!seller||x.seller.toLocaleLowerCase("tr-TR")===seller)&&(!p.q||p.q.split(" ").every(w=>text.includes(normalizeTr(w))))&&(!p.category||(collectionMap[p.category]?true:(x.categorySlug===p.category||x.subSlug===p.category)))&&(!p.brand.length||p.brand.some(b=>normalizeTr(b)===normalizeTr(x.brand)))&&(!p.size.length||p.size.some(s=>x.sizes.includes(s)))&&(!p.color.length||p.color.some(s=>x.colors.includes(s)))&&(p.min===undefined||x.price>=p.min)&&(p.max===undefined||x.price<=p.max)&&(!p.kargo||x.freeShipping)&&(!p.indirim||x.oldPrice>x.price)&&(!p.video||x.hasVideo)&&(!p.fenomen||x.influencer)});if(collectionMap[p.category]?.filter==="indirim")items=items.filter(x=>x.oldPrice>x.price);if(collectionMap[p.category]?.filter==="fenomen")items=items.filter(x=>x.influencer);if(p.sort==="yeni"||collectionMap[p.category]?.sort==="yeni")items.sort((a,b)=>b.created-a.created);else if(p.sort==="cok-satan"||collectionMap[p.category]?.sort==="cok-satan")items.sort((a,b)=>b.best-a.best);else if(p.sort==="fiyat-artan")items.sort((a,b)=>a.price-b.price);else if(p.sort==="fiyat-azalan")items.sort((a,b)=>b.price-a.price);else if(p.sort==="puan")items.sort((a,b)=>b.rating-a.rating);else if(p.q)items.sort((a,b)=>{const q=normalizeTr(p.q),aa=normalizeTr(a.name),bb=normalizeTr(b.name);return Number(!aa.startsWith(q))-Number(!bb.startsWith(q))||b.best-a.best});const total=items.length;return{urunler:items.slice((p.page-1)*24,p.page*24),toplam:total,sayfaSayisi:Math.ceil(total/24)};}
export async function getFacets(p:ListingParams,satici?:string){
if(typeof window!=="undefined"){
 const response=await fetch("/api/public/catalog",{cache:"no-store"});
 if(!response.ok)throw new Error("CATALOG_UNAVAILABLE");
 const result=await response.json();return result.facets;
}
await wait(200);const all=catalogProducts.filter(x=>!satici||x.seller.toLocaleLowerCase("tr-TR")===satici.trim().toLocaleLowerCase("tr-TR"));const counts=(key:(x:typeof all[number])=>string)=>Object.entries(all.reduce<Record<string,number>>((a,x)=>{const k=key(x);a[k]=(a[k]||0)+1;return a},{})).map(([name,count])=>({name,count}));return{toplam:all.length,kategoriler:categoryTree.map(x=>({name:x.name,slug:x.slug,count:all.filter(p=>p.categorySlug===x.slug).length})).filter(x=>x.count>0),markalar:counts(x=>x.brand),bedenler:counts(x=>x.sizes[0]||"Tek Beden"),renkler:counts(x=>x.colors[0]||"Siyah"),fiyatAraligi:{min:all.length?Math.min(...all.map(x=>x.price)):0,max:all.length?Math.max(...all.map(x=>x.price)):0},secenekler:{kargo:all.filter(x=>x.freeShipping).length,indirim:all.filter(x=>x.oldPrice>x.price).length,video:all.filter(x=>x.hasVideo).length,fenomen:all.filter(x=>x.influencer).length}};}
export async function getCategoryBySlugs(slug:string,sub?:string){await wait();const collection=collectionMap[slug];if(collection)return{name:collection.title,slug,subs:[],activeSub:undefined};const c=categoryTree.find(x=>x.slug===slug);if(!c)return null;if(sub&&!c.subs.some(x=>x.slug===sub))return null;return{...c,activeSub:sub?c.subs.find(x=>x.slug===sub):undefined};}
export async function getSubCategories(slug:string){await wait(180);return categoryTree.find(x=>x.slug===slug)?.subs||[];}
export async function getCategoryVideos(slug:string){await wait(180);const p=catalogProducts.filter(x=>x.categorySlug===slug&&x.hasVideo);return p.slice(0,8);}
export async function getVideosByQuery(q:string){await wait(180);return catalogProducts.filter(x=>x.hasVideo&&normalizeTr(x.name+" "+x.category).includes(normalizeTr(q))).slice(0,8);}
export async function getInfluencersByQuery(q:string){await wait(180);const n=normalizeTr(q);return catalogProducts.filter(x=>x.influencer&&(!n||normalizeTr(x.seller+" "+x.sellerName).includes(n))).filter((x,i,a)=>a.findIndex(y=>y.seller===x.seller)===i).slice(0,8);}
