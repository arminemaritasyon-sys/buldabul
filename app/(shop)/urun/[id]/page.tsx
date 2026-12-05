import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {getProductById} from "../../../../data/productService";
import {productJsonLd} from "../../../../data/jsonLd";
import ProductDetailClient from "./ProductDetailClient";
import SellerProductDetail from "./SellerProductDetail";
const ORIGIN="https://buldabul-production.up.railway.app";
async function getSellerProduct(id:string){try{const r=await fetch(ORIGIN+"/api/seller-content?action=public&kind=product&id="+encodeURIComponent(id),{next:{revalidate:30}});if(!r.ok)return null;return (await r.json()).item||null}catch{return null}}
type Props={params:Promise<{id:string}>;searchParams?:Promise<{video?:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {id}=await params;if(!/^\d+$/.test(id)){const p=await getSellerProduct(id);if(!p)return{title:"Ürün bulunamadı | Buldabul"};const canonical=ORIGIN+"/urun/"+p.id;const image=p.gorseller?.[0]?.id?ORIGIN+"/api/seller-media?id="+encodeURIComponent(p.gorseller[0].id):undefined;return{title:`${p.ad} | Buldabul`,description:(p.aciklama||p.ad).slice(0,155),alternates:{canonical},openGraph:{title:`${p.ad} | Buldabul`,description:(p.aciklama||p.ad).slice(0,155),images:image?[image]:[]}};}const p=await getProductById(id);if(!p)return{title:"Ürün bulunamadı | Buldabul"};const canonical=ORIGIN+"/urun/"+p.id;return{title:`${p.name} | Buldabul`,description:p.description.slice(0,155),alternates:{canonical},openGraph:{title:`${p.name} | Buldabul`,description:p.description.slice(0,155),images:[p.images[0]]}};}
export default async function ProductDetailPage({params,searchParams}:Props){const {id}=await params;const query=searchParams?await searchParams:{};if(!/^\d+$/.test(id)){const sellerProduct=await getSellerProduct(id);if(!sellerProduct)notFound();return <SellerProductDetail product={sellerProduct}/>;}const p=await getProductById(id);if(!p)notFound();const canonical=ORIGIN+"/urun/"+p.id;return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:productJsonLd(p,canonical)}}/><ProductDetailClient product={p} videoId={query.video||null}/></>}
