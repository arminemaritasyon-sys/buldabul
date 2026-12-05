"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { UserRound, X, Play, ChevronRight, ChevronLeft, Sparkles, BriefcaseBusiness, Instagram, Youtube, Music2, LogOut } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { categories, influencers } from "../../../data/mock";
import { useMockAuth } from "./AuthContext";
import { drawerQuickLinks, drawerHelpLinks, drawerCategoryIcons } from "../../../data/drawerData";

const quick=drawerQuickLinks.map((item,i)=>({...item,Icon:item.icon,auth:true,count:i===1?"favorites":i===2?"following":undefined}));
const help=drawerHelpLinks;
const iconMap=drawerCategoryIcons;
const avatarUrl=(s:string)=>s.startsWith("http")?s:"https://images.unsplash.com/"+s+"?auto=format&fit=crop&w=96&q=80";
const slug=(s:string)=>s.toLocaleLowerCase("tr-TR").replace(/ı/g,"i").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ş/g,"s").replace(/ö/g,"o").replace(/ç/g,"c").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const groups=[{title:"Giyim",items:["Elbise","Tişört","Pantolon","Gömlek","Etek"]},{title:"Ayakkabı & Çanta",items:["Günlük Ayakkabı","Sneaker","Çanta","Cüzdan"]},{title:"Diğer",items:["Aksesuar","Yeni Sezon","Çok Satanlar","İndirimler"]}];
export default function SideDrawer({open,onClose}:{open:boolean;onClose:()=>void}){
 const pathname=usePathname(),router=useRouter(),reduce=useReducedMotion(),closeRef=useRef<HTMLButtonElement>(null),panelRef=useRef<HTMLElement>(null),firstPanelRef=useRef<HTMLButtonElement>(null),previousPath=useRef(pathname);
 const [category,setCategory]=useState<string|null>(null),[logoutAsk,setLogoutAsk]=useState(false);
 const {isLoggedIn,user,setMockUser}=useMockAuth();
 const [counts,setCounts]=useState({favorites:0,following:0});
 const [dragX,setDragX]=useState(0);
 const [ready,setReady]=useState(false);
 useEffect(()=>{setReady(true);try{setCounts({favorites:JSON.parse(localStorage.getItem("buldabul_favorites")||"[]").length,following:JSON.parse(localStorage.getItem("buldabul_following")||"[]").length})}catch{}},[]);
 useEffect(()=>{if(!open)return;const old=document.body.style.overflow;document.body.style.overflow="hidden";closeRef.current?.focus();const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){onClose();return}if(e.key==="Tab"&&panelRef.current){const els=Array.from(panelRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[tabindex="0"]')).filter(x=>x.offsetParent!==null);if(!els.length)return;const first=els[0],last=els[els.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};document.addEventListener("keydown",key);return()=>{document.body.style.overflow=old;document.removeEventListener("keydown",key)}},[open,onClose]);
 useEffect(()=>{if(!open)return;setCategory(null);const mq=window.matchMedia("(min-width: 1024px)");const resize=()=>{if(mq.matches)onClose()};mq.addEventListener?.("change",resize);return()=>mq.removeEventListener?.("change",resize)},[open,onClose]);
 useEffect(()=>{if(category)requestAnimationFrame(()=>firstPanelRef.current?.focus())},[category]);
 useEffect(()=>{if(previousPath.current!==pathname){previousPath.current=pathname;if(open)onClose()}},[pathname,open,onClose]);
 const go=(href:string,requiresAuth=false)=>{onClose();setCategory(null);router.push(requiresAuth&&!isLoggedIn?"/giris?next="+encodeURIComponent(href):href)};
 const close=()=>{setCategory(null);onClose()};
 const transition=reduce?{duration:.12}:{type:"spring" as const,stiffness:320,damping:34};
 const panelVariants={hidden:{x:"-100%",opacity:reduce?1:0.9},show:{x:0,opacity:1,transition},exit:{x:"-100%",opacity:reduce?1:0.9,transition:reduce?{duration:.1}:{duration:.2}}};
 const cat=categories.find(c=>c===category);
 if(!ready)return null;
 return <AnimatePresence>
 {open&&<motion.div className="fixed inset-0 z-[120] lg:hidden" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:reduce?.12:.2}}>
  <button aria-label="Menüyü kapat" onClick={close} style={{opacity:Math.max(.08,1+dragX/300)}} className="absolute inset-0 z-0 h-full w-full bg-black/40"/>
  <motion.aside ref={panelRef} id="side-drawer" role="dialog" aria-modal="true" aria-label="Ana menü" className="absolute left-0 top-0 z-10 flex h-[100dvh] w-[min(86vw,360px)] flex-col overflow-hidden rounded-r-3xl bg-[#f5f5f5] shadow-[12px_0_32px_rgba(0,0,0,.12)]" variants={panelVariants} initial="hidden" animate="show" exit="exit" drag="x" dragDirectionLock dragConstraints={{left:0,right:0}} dragElastic={{left:.25,right:0}} onDrag={(_,info)=>setDragX(info.offset.x)} onDragEnd={(_,info)=>{setDragX(0);if(info.offset.x < -80||info.velocity.x < -500)close()}}>
   <header className="flex h-14 shrink-0 items-center justify-between bg-[#f5f5f5] px-4">
    <a href="/" onClick={close} aria-label="Buldabul ana sayfa" className="brand-wordmark h-6 shrink-0" style={{fontSize:24,letterSpacing:"normal",lineHeight:"24px"}}>Buldabul</a>
    <button ref={closeRef} onClick={close} aria-label="Menüyü kapat" className="grid h-10 w-10 place-items-center rounded-full bg-white/80 active:scale-[.98]"><X size={19}/></button>
   </header>
   <div className="relative min-h-0 flex-1 overflow-hidden">
    <motion.div className="h-full overflow-y-auto overscroll-contain px-4 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-2" animate={category?{x:-34,opacity:.28}:{x:0,opacity:1}} transition={transition} aria-hidden={!!category}>
     <section className="mb-3 rounded-2xl bg-white p-3">
      <div className="flex min-w-0 items-center gap-3">
       {isLoggedIn&&user?.avatar?<img src={user.avatar} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover"/>:<span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f0f0f0] text-[#888]"><UserRound size={22}/></span>}
       <div className="min-w-0 flex-1"><p className="truncate text-[15px] font-semibold leading-5">{isLoggedIn?user?.name:"Hoş geldin"}</p><p className="mt-0.5 truncate text-[12px] leading-4 text-[#888]">{isLoggedIn?"Hesabımı Yönet":"Giriş yap, kampanyaları kaçırma"}</p></div>
       {isLoggedIn&&<button onClick={()=>go("/hesabim")} aria-label="Hesabımı yönet" className="grid h-10 w-10 shrink-0 place-items-center"><ChevronRight size={19}/></button>}
      </div>
      {!isLoggedIn&&<button onClick={()=>go("/giris")} className="mt-3 h-11 w-full rounded-xl bg-[#f27a1a] text-[14px] font-semibold text-white active:scale-[.98]">Giriş Yap / Üye Ol</button>}
     </section>
     <button onClick={()=>go("/kesfet")} className="drawer-shine relative mb-3 flex h-[72px] w-full min-w-0 items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#F27A1A] to-[#FF9A4D] px-3 text-left text-white">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/20"><Play size={19} fill="white"/></span>
      <span className="flex min-w-0 flex-1 flex-col justify-center">
       <span className="flex min-w-0 items-center gap-2"><b className="shrink-0 text-[18px] font-bold leading-5">Keşfet</b><span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-bold leading-3 text-[#e87922]">YENİ</span></span>
       <small className="mt-1 block truncate text-[12px] leading-4 text-white/85">Ürün videolarını izle</small>
      </span>
      <span className="flex shrink-0 -space-x-2">{influencers.slice(0,3).map(([u,,,a])=><img key={u} src={avatarUrl(a)} alt="" className="h-6 w-6 rounded-full border-2 border-white object-cover"/>)}</span>
     </button>
     <p className="mb-2 px-1 text-[12px] font-semibold leading-4 text-[#888]">HIZLI ERİŞİM</p>
     <section className="mb-3 grid grid-cols-4 items-start gap-1 rounded-2xl bg-white px-2 py-4">
      {quick.map(({label,href,Icon,auth:need,count})=><button key={label} onClick={()=>go(href,need)} aria-label={label==="Takip Ettiklerim"?"Takip Ettiklerim":label} className="relative flex min-w-0 flex-col items-center justify-start gap-[6px] rounded-xl px-0.5 text-center active:scale-[.98]">
       <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f5f5f5] text-[#555]"><Icon size={20}/>{count&&counts[count as keyof typeof counts] > 0&&<><i className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#444] px-1 text-[9px] not-italic text-white">{counts[count as keyof typeof counts]}</i><span className="sr-only">{counts[count as keyof typeof counts]} {count==="favorites"?"favori ürün":"takip edilen hesap"}</span></>}</span>
       <span className="block max-w-full whitespace-nowrap text-[12px] leading-4 text-[#444]">{label==="Takip Ettiklerim"?"Takip":label}</span>
      </button>)}
     </section>
     <p className="mb-2 px-1 text-[12px] font-semibold leading-4 text-[#888]">KATEGORİLER</p>
     <section className="mb-3 overflow-hidden rounded-2xl bg-white px-0">
      {categories.map((name,i)=>{const Icon=iconMap[i]||BriefcaseBusiness;return <button key={name} onClick={()=>setCategory(name)} className="relative flex h-[52px] w-full items-center gap-3 pl-4 pr-4 text-left text-[15px] text-[#333] active:scale-[.98]"><Icon size={21} strokeWidth={1.7} className="shrink-0 text-[#888]"/><span className="min-w-0 flex-1 truncate">{name}</span><ChevronRight size={17} className="shrink-0 text-[#aaa]"/>{i!==categories.length-1&&<span aria-hidden="true" className="absolute bottom-0 left-[47px] right-0 h-px bg-[#f0f0f0]"/>}</button>})}
     </section>
     <section className="mb-3 flex min-w-0 items-center gap-3 rounded-2xl bg-white p-3">
      <Sparkles size={22} className="shrink-0 text-[#777]"/><div className="min-w-0 flex-1"><b className="block text-[15px] font-semibold">İçerik üreticisi misin?</b><span className="block truncate text-[12px] text-[#888]">Ürünlerini Buldabul'da videoyla sat</span></div><button onClick={()=>go("/satici-ol")} className="min-h-9 shrink-0 rounded-lg border border-[#f27a1a] px-3 text-[12px] font-semibold text-[#f27a1a]">Başvur</button>
     </section>
     <p className="mb-2 px-1 text-[12px] font-semibold leading-4 text-[#888]">YARDIM</p>
     <section className="mb-3 overflow-hidden rounded-2xl bg-white px-4">{help.map((item,i)=><button key={item.href} onClick={()=>go(item.href)} className={`flex min-h-12 w-full items-center justify-between text-left text-[14px] text-[#444] ${i!==help.length-1?"border-b border-[#f0f0f0]":""}`}>{item.label}<ChevronRight size={16} className="text-[#aaa]"/></button>)}</section>
     {isLoggedIn&&<button onClick={()=>setLogoutAsk(true)} className="mb-3 flex min-h-12 w-full items-center gap-3 px-2 text-[14px] font-semibold text-red-500"><LogOut size={18}/>Çıkış Yap</button>}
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
   <AnimatePresence>{logoutAsk&&<motion.div className="absolute inset-0 z-20 flex items-end bg-black/40 p-3 pb-[calc(env(safe-area-inset-bottom)+12px)]" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><motion.div className="w-full rounded-3xl bg-white p-5" initial={{y:40}} animate={{y:0}} exit={{y:40}}><div className="mx-auto mb-4 h-1 w-9 rounded-full bg-[#ddd]"/><b className="text-[16px]">Çıkış yapmak istiyor musun?</b><p className="mt-2 text-[13px] text-[#888]">Hesabından güvenli şekilde çıkış yapacaksın.</p><button onClick={()=>{setMockUser(null);setLogoutAsk(false);close()}} className="mt-4 h-11 w-full rounded-xl bg-[#f27a1a] font-semibold text-white">Çıkış Yap</button><button onClick={()=>setLogoutAsk(false)} className="mt-2 h-11 w-full rounded-xl bg-[#f5f5f5]">Vazgeç</button></motion.div></motion.div>}</AnimatePresence>
  </motion.aside>
 </motion.div>}
 </AnimatePresence>;
}
