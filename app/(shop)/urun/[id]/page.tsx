import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {getProductById} from "../../../../data/productService";
import {productJsonLd} from "../../../../data/jsonLd";
import ProductDetailClient from "./ProductDetailClient";
type Props={params:Promise<{id:string}>;searchParams?:Promise<{video?:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {id}=await params;const p=await getProductById(id);if(!p)return{title:"Ürün bulunamadı | Buldabul"};const canonical=`https://buldabul-production.up.railway.app/urun/${p.id}`;return{title:`${p.name} | Buldabul`,description:p.description.slice(0,155),alternates:{canonical},openGraph:{title:`${p.name} | Buldabul`,description:p.description.slice(0,155),images:[p.images[0]]}};}
export default async function ProductDetailPage({params,searchParams}:Props){const {id}=await params;const query=searchParams?await searchParams:{};const p=await getProductById(id);if(!p)notFound();const canonical=`https://buldabul-production.up.railway.app/urun/${p.id}`;return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:productJsonLd(p,canonical)}}/><ProductDetailClient product={p} videoId={query.video||null}/></>}
