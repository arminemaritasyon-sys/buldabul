"use client";
import Image from "next/image";
import Link from "next/link";
import {useEffect,useMemo,useState} from "react";
import {useCart} from "@/store/cart";
import {money} from "@/lib/utils";
import {Minus,Plus,Trash2,ShoppingBag,ShieldCheck} from "lucide-react";
type Product={id:string;slug:string;title:string;price:number;image:string;storeName:string;variants:{id:string;stock:number;title:string}[]};
export default function Cart(){
 const items=useCart(s=>s.items);const quantity=useCart(s=>s.quantity);const remove=useCart(s=>s.remove);
 const [products,setProducts]=useState<Product[]>([]);const [loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;(async()=>{if(!items.length){setProducts([]);setLoading(false);return;}try{const ids=items.map(x=>x.productId).join(",");const r=await fetch("/api/cart-products?ids="+encodeURIComponent(ids),{cache:"no-store"});const d=await r.json();if(active)setProducts(d.products||[]);}finally{if(active)setLoading(false);}})();return()=>{active=false;}},[items]);
 const rows=useMemo(()=>items.map(item=>{const product=products.find(p=>p.id===item.productId);const variant=product?.variants.find(v=>v.id===item.variantId);return product&&variant?{item,product,variant}:null;}).filter(Boolean) as {item:any;product:Product;variant:{id:string;stock:number;title:string}}[],[items,products]);
 const subtotal=rows.reduce((sum,row)=>sum+row.product.price*row.item.quantity,0);
 return <main className="mx-auto min-h-[65vh] max-w-[1120px] px-3 pb-10 pt-5 sm:px-5 sm:pt-8">
  <div className="mb-5 flex items-end justify-between gap-3"><div><p className="text-[11px] font-bold tracking-[.12em] text-[#E8751C]">ALIŞVERİŞİN</p><h1 className="mt-1 text-[25px] font-extrabold text-[#292929]">Sepetim <span className="text-base font-semibold text-[#999]">({rows.length} ürün)</span></h1></div><Link href="/" className="text-xs font-bold text-[#E8751C]">Alışverişe devam et</Link></div>
  {loading?<div className="skeleton h-64 rounded-xl"/>:!rows.length?<section className="flex min-h-[330px] flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-white px-5 text-center"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF2E8] text-[#E8751C]"><ShoppingBag size={27}/></span><h2 className="mt-4 text-lg font-extrabold">Sepetinde henüz ürün yok</h2><p className="mt-1 text-sm text-[#888]">Yayındaki ürünleri keşfedebilirsin.</p><Link href="/" className="mt-5 rounded-lg bg-[#F27A1A] px-6 py-3 text-sm font-bold text-white">Ürünleri keşfet</Link></section>:
  <div className="grid items-start gap-4 lg:grid-cols-[1fr_330px]">
   <section className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white"><div className="border-b border-[#EEE] px-4 py-3 text-xs font-bold">Sepetindeki ürünler</div><div className="divide-y divide-[#EEE]">
    {rows.map(({item,product,variant})=><article key={item.productId+item.variantId} className="flex gap-3 p-3.5">
     <Link href={"/urun/"+product.slug} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F7F7F7]"><Image src={product.image} alt={product.title} fill unoptimized sizes="80px" className="object-contain p-1"/></Link>
     <div className="flex min-w-0 flex-1 flex-col"><div className="flex justify-between gap-2"><div className="min-w-0"><p className="text-[11px] text-[#888]">{product.storeName}</p><Link href={"/urun/"+product.slug} className="mt-1 line-clamp-2 text-sm font-semibold">{product.title}</Link><p className="mt-1 text-[11px] text-[#888]">{variant.title}</p></div><button onClick={()=>remove(item.productId,item.variantId)} aria-label="Ürünü kaldır" className="h-8 w-8 shrink-0 text-[#999]"><Trash2 size={16}/></button></div>
      <div className="mt-auto flex items-center justify-between pt-2"><div className="flex h-8 items-center overflow-hidden rounded-md border border-[#E5E5E5]"><button onClick={()=>quantity(item.productId,item.variantId,item.quantity-1)} className="h-full w-8"><Minus size={13}/></button><span className="min-w-8 text-center text-xs font-bold">{item.quantity}</span><button onClick={()=>quantity(item.productId,item.variantId,item.quantity+1)} className="h-full w-8"><Plus size={13}/></button></div><b className="text-base text-[#E8751C]">{money(product.price*item.quantity)}</b></div>
     </div>
    </article>)}
   </div></section>
   <aside className="rounded-xl border border-[#EAEAEA] bg-white p-4"><h2 className="font-extrabold">Sipariş özeti</h2><div className="mt-4 flex justify-between text-sm"><span className="text-[#777]">Ürün toplamı</span><b>{money(subtotal)}</b></div><div className="mt-4 flex justify-between border-t border-[#EEE] pt-4 text-sm"><b>Toplam</b><b className="text-xl text-[#E8751C]">{money(subtotal)}</b></div><Link href="/odeme" className="mt-5 flex w-full items-center justify-center rounded-lg bg-[#F27A1A] py-3.5 text-sm font-extrabold text-white">Teslimat bilgilerine geç</Link><div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#888]"><ShieldCheck size={14} className="text-[#15945C]"/> Kapıda ödeme</div></aside>
  </div>}
 </main>;
}
