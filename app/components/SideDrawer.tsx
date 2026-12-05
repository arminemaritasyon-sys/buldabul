"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { UserRound, X, Play, ChevronRight, ChevronLeft, Package, Heart, Users, Ticket, Shirt, User, Baby, Sofa, ShoppingBasket, Sparkles, BriefcaseBusiness, Footprints, Laptop, Dumbbell, Watch, Truck, HelpCircle, RotateCcw, Instagram, Youtube, Music2, LogOut, BadgeCheck } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { categories, influencers } from "../../data/mock";

type MockUser={name:string;avatar:string};
export const mockAuth={isLoggedIn:false,user:null as MockUser|null};
const quick=[{label:"Siparişlerim",href:"/siparislerim",Icon:Package,auth:true},{label:"Favorilerim",href:"/favoriler",Icon:Heart,auth:true,count:"favorites"},{label:"Takip Ettiklerim",href:"/takip",Icon:Users,auth:true,count:"following"},{label:"Kuponlarım",href:"/kuponlarim",Icon:Ticket,auth:true}];
const help=[{label:"Yardım Merkezi",href:"/yardim"},{label:"Sipariş Takibi",href:"/siparis-takibi"},{label:"İade ve Değişim",href:"/iade-degisim"}];
const iconMap=[Shirt,User,Baby,Sofa,ShoppingBasket,Sparkles,Footprints,Laptop,Dumbbell,Watch];
const avatarUrl=(s:string)=>s.startsWith("http")?s:"https://images.unsplash.com/"+s+"?auto=format&fit=crop&w=96&q=80";
const slug=(s:string)=>s.toLocaleLowerCase("tr-TR").replace(/ı/g,"i").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ş/g,"s").replace(/ö/g,"o").replace(/ç/g,"c").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const groups=[{title:"Giyim",items:["Elbise","Tişört","Pantolon","Gömlek","Etek"]},{title:"Ayakkabı & Çanta",items:["Günlük Ayakkabı","Sneaker","Çanta","Cüzdan"]},{title:"Diğer",items:["Aksesuar","Yeni Sezon","Çok Satanlar","İndirimler"]}];
export default function SideDrawer({open,onClose}:{open:boolean;onClose:()=>void}){
 const pathname=usePathname(),router=useRouter(),reduce=useReducedMotion(),closeRef=useRef<HTMLButtonElement>(null),panelRef=useRef<HTMLElement>(null),firstPanelRef=useRef<HTMLButtonElement>(null),previousPath=useRef(pathname);
 const [category,setCategory]=useState<string|null>(null),[logoutAsk,setLogoutAsk]=useState(false);
 const [auth,setAuth]=useState(mockAuth);
 const [counts,setCounts]=useState({favorites:0,following:0});
 const [dragX,setDragX]=useState(0);
 const [ready,setReady]=useState(false);
 useEffect(()=>{setReady(true);try{setCounts({favorites:JSON.parse(localStorage.getItem("buldabul_favorites")||"[]").length,following:JSON.parse(localStorage.getItem("buldabul_following")||"[]").length})}catch{}},[]);
 useEffect(()=>{if(!open)return;const old=document.body.style.overflow;document.body.style.overflow="hidden";closeRef.current?.focus();const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){onClose();return}if(e.key==="Tab"&&panelRef.current){const els=Array.from(panelRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[tabindex="0"]')).filter(x=>x.offsetParent!==null);if(!els.length)return;const first=els[0],last=els[els.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};document.addEventListener("keydown",key);return()=>{document.body.style.overflow=old;document.removeEventListener("keydown",key)}},[open,onClose]);
 useEffect(()=>{if(!open)return;setCategory(null);const mq=window.matchMedia("(min-width: 1024px)");const resize=()=>{if(mq.matches)onClose()};mq.addEventListener?.("change",resize);return()=>mq.removeEventListener?.("change",resize)},[open,onClose]);
 useEffect(()=>{if(category)requestAnimationFrame(()=>firstPanelRef.current?.focus())},[category]);
 useEffect(()=>{if(previousPath.current!==pathname){previousPath.current=pathname;if(open)onClose()}},[pathname,open,onClose]);
 const go=(href:string,requiresAuth=false)=>{onClose();setCategory(null);router.push(requiresAuth&&!auth.isLoggedIn?"/giris?next="+encodeURIComponent(href):href)};
 const close=()=>{setCategory(null);onClose()};
 const transition=reduce?{duration:.12}:{type:"spring" as const,stiffness:320,damping:34};
 const panelVariants={hidden:{x:"-100%",opacity:reduce?1:0.9},show:{x:0,opacity:1,transition},exit:{x:"-100%",opacity:reduce?1:0.9,transition:reduce?{duration:.1}:{duration:.2}}};
 const cat=categories.find(c=>c===category);
 if(!ready)return null;
 return <AnimatePresence>
 {open&&<motion.div className="fixed inset-0 z-[120] lg:hidden" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:reduce?.12:.2}}>
  <button aria-label="Menüyü kapat" onClick={close} className="absolute inset-0 h-full w-full bg-black/40"/>
  <motion.aside ref={panelRef} id="side-drawer" role="dialog" aria-modal="true" aria-label="Ana menü" className="absolute left-0 top-0 flex h-[100dvh] w-[min(86vw,360px)] flex-col overflow-hidden rounded-r-3xl bg-white shadow-[12px_0_32px_rgba(0,0,0,.12)]" variants={panelVariants} initial="hidden" animate="show" exit="exit" drag="x" dragDirectionLock dragConstraints={{left:0,right:0}} dragElastic={{left:.25,right:0}} onDrag={(_,info)=>setDragX(info.offset.x)} onDragEnd={(_,info)=>{setDragX(0);if(info.offset.x < -80||info.velocity.x < -500)close()}}>
   <header className="flex h-[76px] shrink-0 items-center justify-between px-4 pt-[env(safe-area-inset-top)]">
    <a href="/" onClick={close} className="brand-wordmark text-[30px]">Buldabul</a>
    <button ref={closeRef} onClick={close} aria-label="Menüyü kapat" className="grid h-10 w-10 place-items-center rounded-full bg-[#f0f0f0] active:scale-[.98]"><X size={19}/></button>
   </header>
   <div className="relative min-h-0 flex-1 overflow-hidden">
    <motion.div className="h-full overflow-y-auto overscroll-contain px-4 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-2" animate={category?{x:-34,opacity:.28}:{x:0,opacity:1}} transition={transition} aria-hidden={!!category}>
     <div className="mb-3 rounded-2xl bg-[#f5f5f5] p-3">
      <div className="flex items-center gap-3 rounded-xl bg-white p-3">
       {auth.isLoggedIn&&auth.user?.avatar?<img src={auth.user.avatar} alt="" className="h-12 w-12 rounded-full object-cover"/>:<span className="grid h-12 w-12 place-items-center rounded-full bg-[#f0f0f0] text-[#888]"><UserRound size={23}/></span>}
       <div className="min-w-0 flex-1"><p className="text-[15px] font-semibold">{auth.isLoggedIn?auth.user?.name:"Hoş geldin"}</p><p className="mt-1 text-[12px] text-[#888]">{auth.isLoggedIn?"Hesabımı Yönet":"Alışverişe ve Keşfet'e katılmak için giriş yap"}</p></div>
       {auth.isLoggedIn&&<button onClick={()=>go("/hesabim")} aria-label="Hesabımı yönet" className="grid h-10 w-10 place-items-center"><ChevronRight size={19}/></button>}
      </div>
      {!auth.isLoggedIn&&<button onClick={()=>go("/giris")} className="mt-3 h-11 w-full rounded-xl bg-[#f27a1a] text-[14px] font-semibold text-white active:scale-[.98]">Giriş Yap / Üye Ol</button>}
     </div>
     <button onClick={()=>go("/kesfet")} className="drawer-shine relative mb-4 flex h-[88px] w-full items-center overflow-hidden rounded-2xl bg-gradient-to-r from-[#f27a1a] to-[#ff9a4d] px-3 text-left text-white">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/20"><Play size={21} fill="white"/></span>
      <span className="ml-3 min-w-0 flex-1"><b className="block text-[18px] font-bold">Keşfet</b><small className="mt-1 block text-[12px] text-white/85">Fenomenlerin ürün videolarını izle</small></span>
      <span className="absolute right-3 top-2 rounded-full bg-white px-2 py-1 text-[9px] font-bold text-[#e87922]">YENİ</span>
      <span className="absolute bottom-2 right-3 flex -space-x-2">{influencers.slice(0,3).map(([u,, ,a])=><img key={u} src={avatarUrl(a)} alt="" className="h-6 w-6 rounded-full border-2 border-white object-cover"/>)}</span>
     </button>
     <p className="mb-2 px-1 text-[11px] font-semibold tracking-wider text-[#888]">HIZLI ERİŞİM</p>
     <div className="mb-4 grid grid-cols-4 gap-1 rounded-2xl bg-white p-2">
      {quick.map(({label,href,Icon,auth:need,count})=><button key={label} onClick={()=>go(href,need)} className="relative flex min-h-[84px] flex-col items-center justify-center gap-2 rounded-xl px-1 active:scale-[.98]">
       <span className="relative grid h-11 w-11 place-items-center rounded-full bg-[#f5f5f5] text-[#555]"><Icon size={20}/>{count&&counts[count as keyof typeof counts] > 0&&<><i className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#444] px-1 text-[9px] not-italic text-white">{counts[count as keyof typeof counts]}</i><span className="sr-only">{counts[count as keyof typeof counts]} {count==="favorites"?"favori ürün":"takip edilen hesap"}</span></>}</span>
       <span className="text-center text-[11px] text-[#444]">{label}</span>
      </button>)}
     </div>
     <p className="mb-2 px-1 text-[11px] font-semibold tracking-wider text-[#888]">KATEGORİLER</p>
     <div className="mb-4 rounded-2xl bg-white px-3">
      {categories.map((name,i)=>{const Icon=iconMap[i]||BriefcaseBusiness;return <button key={name} onClick={()=>setCategory(name)} className="flex min-h-[50px] w-full items-center gap-3 text-left text-[15px] text-[#333] active:scale-[.98]"><Icon size={21} strokeWidth={1.7} className="shrink-0 text-[#888]"/><span className="flex-1">{name}</span><ChevronRight size={17} className="text-[#aaa]"/>{i!==categories.length-1&&<span className="absolute ml-[34px] mt-[49px] h-px w-[calc(100%-72px)] bg-[#f0f0f0]"/>}</button>})}
     </div>
     <div className="mb-4 flex items-center gap-3 rounded-2xl bg-white p-3">
      <Sparkles size={22} className="text-[#777]"/><div className="min-w-0 flex-1"><b className="block text-[15px] font-semibold">Fenomen musun?</b><span className="text-[12px] text-[#888]">Ürünlerini Buldabul'da videoyla sat</span></div><button onClick={()=>go("/satici-ol")} className="min-h-9 rounded-lg border border-[#f27a1a] px-3 text-[12px] font-semibold text-[#f27a1a]">Başvur</button>
     </div>
     <p className="mb-2 px-1 text-[11px] font-semibold tracking-wider text-[#888]">YARDIM</p>
     <div className="mb-4 rounded-2xl bg-white px-3">{help.map((item,i)=><button key={item.href} onClick={()=>go(item.href)} className="flex min-h-12 w-full items-center justify-between text-left text-[14px] text-[#444]">{item.label}<ChevronRight size={16} className="text-[#aaa]"/></button>)}</div>
     {auth.isLoggedIn&&<button onClick={()=>setLogoutAsk(true)} className="mb-4 flex min-h-12 w-full items-center gap-3 px-2 text-[14px] font-semibold text-red-500"><LogOut size={18}/>Çıkış Yap</button>}
     <div className="flex items-center justify-center gap-5 py-3 text-[#999]"><Instagram size={19}/><Music2 size={19}/><Youtube size={19}/></div><p className="pb-2 text-center text-[10px] text-[#aaa]">Buldabul · v1.0</p>
    </motion.div>
    <AnimatePresence>{cat&&<motion.div key={cat} className="absolute inset-0 flex flex-col bg-[#f5f5f5] px-4 pb-[calc(env(safe-area-inset-bottom)+16px)]" initial={{x:"100%"}} animate={{x:0}} exit={{x:"100%"}} transition={transition}>
      <div className="flex h-[56px] shrink-0 items-center gap-3 bg-[#f5f5f5]"><button ref={firstPanelRef} onClick={()=>setCategory(null)} aria-label="Kategorilere geri dön" className="grid h-10 w-10 place-items-center rounded-full bg-white"><ChevronLeft size={21}/></button><b className="text-[15px] font-semibold">{cat}</b></div>
      <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-white px-3">
       <button onClick={()=>go("/kategori/"+slug(cat))} className="flex min-h-[52px] w-full items-center justify-between border-b border-[#f0f0f0] text-left text-[14px] font-semibold">Tüm {cat} Ürünleri<ChevronRight size={17}/></button>
       {groups.map(group=><section key={group.title} className="py-3"><p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#888]">{group.title}</p>{group.items.map(item=><button key={item} onClick={()=>go("/kategori/"+slug(cat)+"/"+slug(item))} className="flex min-h-11 w-full items-center justify-between text-left text-[14px] text-[#444]">{item}<ChevronRight size={15} className="text-[#aaa]"/></button>)}</section>)}
      </div>
     </motion.div>}</AnimatePresence>
   </div>
   <AnimatePresence>{logoutAsk&&<motion.div className="absolute inset-0 z-20 flex items-end bg-black/40 p-3 pb-[calc(env(safe-area-inset-bottom)+12px)]" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><motion.div className="w-full rounded-3xl bg-white p-5" initial={{y:40}} animate={{y:0}} exit={{y:40}}><div className="mx-auto mb-4 h-1 w-9 rounded-full bg-[#ddd]"/><b className="text-[16px]">Çıkış yapmak istiyor musun?</b><p className="mt-2 text-[13px] text-[#888]">Hesabından güvenli şekilde çıkış yapacaksın.</p><button onClick={()=>{setAuth({isLoggedIn:false,user:null});setLogoutAsk(false);close()}} className="mt-4 h-11 w-full rounded-xl bg-[#f27a1a] font-semibold text-white">Çıkış Yap</button><button onClick={()=>setLogoutAsk(false)} className="mt-2 h-11 w-full rounded-xl bg-[#f5f5f5]">Vazgeç</button></motion.div></motion.div>}</AnimatePresence>
  </motion.aside>
 </motion.div>}
 </AnimatePresence>;
}
