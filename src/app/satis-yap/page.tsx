"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ArrowUpRight,Boxes,ChartNoAxesCombined,ClipboardList,ExternalLink,LoaderCircle,Package,Plus,Settings,Store,Video,Wallet} from "lucide-react";
type Data={storeId:string;name:string;handle:string;status:string;productCount:number;activeProducts:number;orderCount:number;openOrders:number;grossSales:number;videoCount:number};
const money=(n:number)=>Number(n||0).toLocaleString("tr-TR",{style:"currency",currency:"TRY",maximumFractionDigits:0});
export default function SellerDashboard(){
 const router=useRouter();const [data,setData]=useState<Data|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 useEffect(()=>{let live=true;(async()=>{try{const r=await fetch("/api/seller/dashboard",{cache:"no-store"});if(r.status===401){router.replace("/giris?redirectTo=%2Fsatis-yap");return;}const d=await r.json();if(!r.ok)throw new Error(d.error||"Panel yüklenemedi.");if(live)setData(d.dashboard||null);}catch(e:any){if(live)setError(e.message||"Panel yüklenemedi.");}finally{if(live)setLoading(false);}})();return()=>{live=false;}},[router]);
 const links=[{href:"/satici-urunler",title:"Ürün yönetimi",desc:"Ürün ekle, fiyat ve stok düzenle",icon:Package},{href:"/satici-siparisler",title:"Siparişler",desc:"Yeni siparişleri ve teslimatları takip et",icon:ClipboardList},{href:"/hesabim",title:"Video ve içerikler",desc:"Keşfet için video paylaş",icon:Video},{href:"/satis-yap/kurulum",title:"Mağaza ayarları",desc:"Mağaza bilgilerini düzenle",icon:Settings}];
 if(loading)return <main className="mx-auto max-w-6xl px-4 py-8"><div className="skeleton h-36 rounded-2xl"/><div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">{[1,2,3,4].map(i=><div key={i} className="skeleton h-24 rounded-xl"/> )}</div></main>;
 if(!data)return <main className="mx-auto max-w-xl px-4 py-20 text-center"><Store size={34} className="mx-auto text-[#E8751C]"/><h1 className="mt-4 text-xl font-extrabold">Satış alanını oluştur</h1><p className="mt-2 text-sm text-[#777]">Mağazanı aç, ürünlerini yayınla ve siparişlerini tek yerden yönet.</p><Link href="/satis-yap/kurulum" className="mt-5 inline-flex rounded-xl bg-[#F27A1A] px-6 py-3 text-sm font-bold text-white">Mağaza oluştur</Link></main>;
 return <main className="mx-auto min-h-[70vh] max-w-6xl px-3 pb-28 pt-5 sm:px-5 sm:pt-8">
  <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[.18em] text-[#E8751C]">BULDABUL SELLER</p><h1 className="mt-1 text-2xl font-extrabold text-[#242424]">Satıcı paneli</h1><p className="mt-1 text-sm text-[#888]">{data.name} · @{data.handle}</p></div><Link href={"/magaza/"+data.handle} className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E7E7E7] bg-white px-3 text-xs font-bold">Mağazayı görüntüle <ExternalLink size={14}/></Link></div>
  <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
   {[{label:"Toplam satış",value:money(data.grossSales),icon:Wallet},{label:"Sipariş",value:data.orderCount,icon:ClipboardList},{label:"Yayındaki ürün",value:data.activeProducts,icon:Boxes},{label:"Bekleyen işlem",value:data.openOrders,icon:ChartNoAxesCombined}].map((x,i)=><div key={x.label} className="rounded-xl border border-[#EAEAEA] bg-white p-4"><div className="flex items-center justify-between text-[#888]"><span className="text-[11px] font-semibold">{x.label}</span><x.icon size={16}/></div><p className="mt-3 text-xl font-extrabold text-[#292929]">{x.value}</p></div>)}
  </div>
  <div className="mt-7 flex items-center justify-between"><h2 className="text-base font-extrabold">Mağazanı yönet</h2><Link href="/satici-urunler" className="text-xs font-bold text-[#E8751C]">Tüm ürünler</Link></div>
  <div className="mt-3 grid gap-3 sm:grid-cols-2">
   {links.map(x=><Link key={x.href} href={x.href} className="group flex min-h-[94px] items-center gap-3 rounded-xl border border-[#EAEAEA] bg-white p-4 transition hover:border-[#F3B17C]"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF2E8] text-[#E8751C]"><x.icon size={20}/></span><span className="min-w-0 flex-1"><b className="block text-sm">{x.title}</b><small className="mt-1 block text-xs text-[#888]">{x.desc}</small></span><ArrowUpRight size={17} className="text-[#AAA] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"/></Link>)}
  </div>
  <Link href="/satici-urunler" className="mt-6 flex min-h-14 items-center justify-center gap-2 rounded-xl bg-[#F27A1A] text-sm font-extrabold text-white"><Plus size={18}/> Yeni ürün ekle</Link>
  {error&&<p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
 </main>;
}
