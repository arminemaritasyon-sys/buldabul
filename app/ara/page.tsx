import ListingClient from "../katalog/ListingClient";import {parseListingParams} from "../../data/listingParams";import {searchProducts} from "../../data/catalogService";
type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};
export async function generateMetadata({searchParams}:Props){const p=parseListingParams(await searchParams);return{title:p.q?`"${p.q}" araması | Buldabul`:"Ürün Ara | Buldabul",robots:{index:false,follow:true}}}
export default async function SearchPage({searchParams}:Props){const p=parseListingParams(await searchParams);if(p.q||p.brand.length||p.category||p.kargo||p.indirim||p.video||p.fenomen||p.size.length||p.color.length)await searchProducts(p);return <ListingClient title="Arama Sonuçları" initial={p}/>;}
