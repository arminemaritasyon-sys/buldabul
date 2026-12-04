"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {ArrowLeft,LoaderCircle,PackagePlus} from "lucide-react";
type Item={id:string;title:string;slug:string;price:number;stock:number;status:string;image:string;sold:number};
export default function SellerProducts(){
 const router=useRouter();
 const [items,setItems]=useState<Item[]>([]);
 const [title,setTitle]=useState("");const [description,setDescription]=useState("");const [price,setPrice]=useState("");const [oldPrice,setOldPrice]=useState("");const [stock,setStock]=useState("10");const [image,setImage]=useState("");const [category,setCategory]=useState("Moda");
 const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [error,setError]=useState("");const [message,setMessage]=useState("");
 async function refresh(){const r=await fetch("/api/seller/products",{cache:"no-store"});if(r.status===401){router.replace("/giris?redirectTo=%2Fsatici-urunler");return;}const d=await r.json();if(!r.ok)throw new Error(d.error||"Ürünler yüklenemedi.");setItems(d.products||[]);}
 useEffect(()=>{refresh().catch(e=>setError(e.message)).finally(()=>setLoading(false));},[]);
 async function submit(e:React.FormEvent){e.preventDefault();setSaving(true);setError("");setMessage("");try{const r=await fetch("/api/seller/products",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title,description,price:Number(price),compareAtPrice:oldPrice?Number(oldPrice):null,stock:Number(stock),image,category})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Ürün yayınlanamadı.");setTitle("");setDescription("");setPrice("");setOldPrice("");setStock("10");setImage("");setMessage("Ürün mağazanda yayına alındı.");await refresh();}catch(e:any){setError(e.message||"Ürün eklenemedi.");}finally{setSaving(false);}}
 return <main className="mx-auto max-w-[850px] px-3 pb-28 pt-5 sm:px-5">
  <Link href="/satis-yap" className="mb-4 inline-flex items-center gap-2 text-xs font-bold text-[#666]"><ArrowLeft size={15}/> Satış paneli</Link>
  <h1 className="mb-4 text-xl font-extrabold text-[#292929]">Ürünlerini yönet</h1>
  <form onSubmit={submit} className="space-y-3 rounded-2xl border border-[#EAEAEA] bg-white p-4 sm:p-6">
   <div className="mb-2 flex items-center gap-2"><PackagePlus size={19} className="text-[#E8751C]"/><h2 className="font-extrabold">Yeni ürün yayınla</h2></div>
   <label className="block text-xs font-semibold text-[#555]">Ürün adı<input required minLength={2} maxLength={120} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ürün adı" className="mt-1.5 h-12 w-full rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-3 text-base font-normal"/></label>
   <div className="grid grid-cols-2 gap-3">
    <label className="block text-xs font-semibold text-[#555]">Satış fiyatı (₺)<input required type="number" min="0.01" step="0.01" value={price} onChange={e=>setPrice(e.target.value)} className="mt-1.5 h-12 w-full rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-3 text-base font-normal"/></label>
    <label className="block text-xs font-semibold text-[#555]">Önceki fiyat (₺)<input type="number" min="0.01" step="0.01" value={oldPrice} onChange={e=>setOldPrice(e.target.value)} placeholder="İsteğe bağlı" className="mt-1.5 h-12 w-full rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-3 text-base font-normal"/></label>
    <label className="block text-xs font-semibold text-[#555]">Stok<input required type="number" min="0" max="100000" value={stock} onChange={e=>setStock(e.target.value)} className="mt-1.5 h-12 w-full rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-3 text-base font-normal"/></label>
    <label className="block text-xs font-semibold text-[#555]">Kategori<select value={category} onChange={e=>setCategory(e.target.value)} className="mt-1.5 h-12 w-full rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-3 text-base font-normal"><option>Moda</option><option>Güzellik</option><option>Elektronik</option><option>Ev ve yaşam</option><option>Spor</option><option>Diğer</option></select></label>
   </div>
   <label className="block text-xs font-semibold text-[#555]">Ürün görsel bağlantısı<input required type="url" value={image} onChange={e=>setImage(e.target.value)} placeholder="https://..." className="mt-1.5 h-12 w-full rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-3 text-base font-normal"/></label>
   <label className="block text-xs font-semibold text-[#555]">Açıklama<textarea rows={3} maxLength={3000} value={description} onChange={e=>setDescription(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-base font-normal"/></label>
   {error&&<p role="alert" className="rounded-lg bg-[#FFF2EF] p-3 text-xs text-[#A33D32]">{error}</p>}
   {message&&<p role="status" className="rounded-lg bg-[#EFF9F2] p-3 text-xs text-[#237A47]">{message}</p>}
   <button disabled={saving} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#F27A1A] text-sm font-extrabold text-white disabled:opacity-60">{saving?<LoaderCircle size={18} className="animate-spin"/>:"Ürünü yayınla"}</button>
  </form>
  <section className="mt-5 rounded-2xl border border-[#EAEAEA] bg-white p-4 sm:p-6">
   <div className="mb-3 flex items-center justify-between"><h2 className="font-extrabold">Yayındaki ürünlerin</h2><span className="text-xs text-[#888]">{items.length} ürün</span></div>
   {loading?<div className="skeleton h-24 rounded-xl"/>:items.length?<div className="divide-y divide-[#EEE]">{items.map(p=><div key={p.id} className="flex items-center gap-3 py-3"><div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F6F6F6]">{p.image&&<img src={p.image} alt="" className="h-full w-full object-cover"/>}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-[#333]">{p.title}</p><p className="mt-1 text-xs text-[#888]">{Number(p.price).toLocaleString("tr-TR",{style:"currency",currency:"TRY"})} · Stok {p.stock} · {p.sold} satış</p></div><Link href={"/urun/"+p.slug} className="text-xs font-bold text-[#E8751C]">Aç</Link></div>)}</div>:<p className="py-8 text-center text-sm text-[#888]">Henüz ürün eklenmedi.</p>}
  </section>
 </main>;
}
