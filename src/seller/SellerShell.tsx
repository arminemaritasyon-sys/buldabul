"use client";
import {useEffect,useState} from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {LayoutGrid,Clapperboard,Package,PackagePlus,UserRound,LogOut,ChevronLeft,Store,Wrench} from "lucide-react";
import {useSellerAuth} from "./SellerAuthContext";
import {sellerHref} from "./sellerUrl";
const DevToolsSheet=dynamic(()=>import("./DevToolsSheet"),{ssr:false});
const nav=[{label:"Genel",path:"/",Icon:LayoutGrid},{label:"Videolar",path:"/videolar",Icon:Clapperboard},{label:"Ürünler",path:"/urunler",Icon:Package},{label:"Ürün Ekle",path:"/urunler/yeni",Icon:PackagePlus},{label:"Hesap",path:"/hesap",Icon:UserRound}];
function Brand(){return <div className="flex items-center gap-2"><span className="brand-wordmark text-[22px]">Buldabul</span><span className="rounded-full bg-[#F0F0F0] px-2 py-1 text-[11px] font-semibold text-[#777]">Satıcı Merkezi</span></div>}
function Avatar({name,onClick}:{name:string;onClick:()=>void}){return <button onClick={onClick} aria-label="Hesap" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EAEAEA] text-[13px] font-bold text-[#555]">{name.trim().charAt(0).toLocaleUpperCase("tr-TR")||"S"}</button>}
export default function SellerShell({children}:{children:React.ReactNode}){
 const {status,seller,logout,storageWarning}=useSellerAuth(),router=useRouter(),pathname=usePathname();const [scrolled,setScrolled]=useState(false),[devOpen,setDevOpen]=useState(false);
 const productEditorPage=/\/urunler\/(yeni|[^/]+)$/.test(pathname);const videoEditorPage=/\/videolar\/[^/]+$/.test(pathname);const subPage=/\/hesap\/(magaza|ticari|kargo|guvenlik|sozlesme|destek)$/.test(pathname)||productEditorPage||videoEditorPage;
 const current=nav.find(n=>n.path==="/"?(pathname==="/"||pathname==="/satici"):(pathname.endsWith(n.path)))?.path||"";
 useEffect(()=>{const onScroll=()=>setScrolled(window.scrollY>0);window.addEventListener("scroll",onScroll,{passive:true});onScroll();return()=>window.removeEventListener("scroll",onScroll)},[]);
 useEffect(()=>{if(status==="guest"){const p=pathname+(window.location.search||"");router.replace(sellerHref("/giris?next="+encodeURIComponent(p)))}},[status,pathname,router]);
 if(status==="loading"||status==="guest")return <div className="seller-root seller-shell"><div className="seller-main"><div className="mb-6 h-8 w-40 animate-pulse rounded bg-[#E8E8E8]"/><div className="mb-4 h-28 animate-pulse rounded-2xl bg-white"/><div className="grid grid-cols-2 gap-3"><div className="h-28 animate-pulse rounded-2xl bg-white"/><div className="h-28 animate-pulse rounded-2xl bg-white"/></div></div></div>;
 if(!seller)return null;
 const openAccount=()=>router.push(sellerHref("/hesap"));
 const exit=async()=>{if(window.confirm("Satıcı hesabından çıkış yapmak istiyor musun?")){await logout();router.replace(sellerHref("/giris"))}};
 const isDev=process.env.NODE_ENV==="development"||process.env.NEXT_PUBLIC_MOCK_SELLERS==="1";
 const first=seller.ad.trim().split(/\s+/)[0]||seller.ad;
 const pageTitle=current==="/"?"Merhaba, "+first:(nav.find(n=>n.path===current)?.label||"Genel");
 return <div className="seller-root seller-shell">
  <aside className="seller-sidebar">
   <Link href={sellerHref("/")} className="mb-9 px-2"><Brand/></Link>
   <nav className="space-y-1">{nav.map(({label,path,Icon})=>{const active=current===path;return <Link key={path} href={sellerHref(path)} aria-current={active?"page":undefined} className={"relative flex h-[52px] items-center gap-4 rounded-xl px-4 text-[14px] "+(active?"bg-[#F5F5F5] font-semibold text-[#222]":"text-[#666]")}><Icon size={20} strokeWidth={active?2.4:1.8}/>{label}{active&&<span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r bg-[#2F6B3F]"/>}</Link>})}</nav>
   <div className="mt-auto border-t border-[#F0F0F0] pt-4">
    <button onClick={openAccount} className="flex min-h-[56px] w-full items-center gap-3 rounded-xl px-2 text-left"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EAEAEA] font-bold text-[#666]">{seller.magazaAdi?.[0]||seller.ad[0]}</span><span className="min-w-0 flex-1"><b className="block truncate text-[13px]">{seller.magazaAdi||seller.ad}</b><small className="block truncate text-[11px] text-[#888]">@{seller.kullaniciadi||"kullaniciadi"}</small></span></button>
    <button onClick={exit} className="mt-2 flex min-h-11 items-center gap-2 px-3 text-[13px] font-medium text-[#777]"><LogOut size={17}/>Çıkış Yap</button>
   </div>
  </aside>
  <div className={"seller-mobile-top "+(scrolled?"is-scrolled":"")+((productEditorPage||videoEditorPage)?" hidden":"")}>
   {subPage?<div className="seller-subbar"><button onClick={()=>router.push(sellerHref("/hesap"))} className="grid h-10 w-10 place-items-center rounded-full bg-[#F0F0F0]" aria-label="Geri"><ChevronLeft size={20}/></button><span className="text-center text-[15px] font-semibold">{pathname.endsWith("/magaza")?"Mağaza Profili":pathname.endsWith("/ticari")?"Ticari Bilgiler":pathname.endsWith("/kargo")?"Kargo ve Tatil":pathname.endsWith("/sozlesme")?"Satıcı Sözleşmesi":pathname.endsWith("/destek")?"Yardım ve Destek":"Şifre ve Güvenlik"}</span><span/></div>:<div className="flex h-[52px] items-center justify-between px-4"><Brand/><Avatar name={seller.magazaAdi||seller.ad} onClick={openAccount}/></div>}
  </div>
  <main className="seller-main">
   {!subPage&&<div className="seller-page-heading"><h1 className="seller-large-title">{pageTitle}</h1>{current==="/"&&<p className="mt-1 text-[13px] text-[#888]">@{seller.kullaniciadi||"kullaniciadi"}</p>}</div>}
   {storageWarning&&<p className="mb-4 text-[12px] text-[#888]">Tarayıcı depolaması kullanılamıyor; bilgilerin sayfayı kapatınca silinir</p>}
   <div className="seller-animate">{children}</div>
  </main>
  {!subPage&&<nav className="seller-bottom" aria-label="Satıcı menüsü">{nav.map(({label,path,Icon})=><Link key={path} href={sellerHref(path)} aria-current={current===path?"page":undefined} className="seller-nav-item"><Icon size={22} strokeWidth={current===path?2.5:1.8}/><span>{label}</span></Link>)}</nav>}
  {isDev&&<><button onClick={()=>setDevOpen(true)} aria-label="Geliştirici aracı" className="fixed bottom-[calc(76px+env(safe-area-inset-bottom))] left-3 z-50 grid h-10 w-10 place-items-center rounded-full bg-[#777]/15 text-[#777] backdrop-blur"><Wrench size={18}/></button><DevToolsSheet open={devOpen} onClose={()=>setDevOpen(false)}/></>}
 </div>
}
