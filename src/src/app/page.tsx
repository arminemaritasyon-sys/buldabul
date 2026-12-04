"use client";
import { useMemo, useState } from "react";
import { Search, Heart, ShoppingBag, ChevronDown, ArrowUpRight, Menu, X, ShieldCheck, Play, Instagram, Check, SlidersHorizontal } from "lucide-react";

const creators = [
  { name: "Ayşe Yılmaz", handle: "@ayseylekombin", tag: "Stil", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&q=85" },
  { name: "Melisa Kaya", handle: "@melisabeauty", tag: "Güzellik", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=160&q=85" },
  { name: "Elif Demir", handle: "@elifschoice", tag: "Yaşam", image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=160&q=85" },
  { name: "Derya Akın", handle: "@deryastyle", tag: "Stil", image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=160&q=85" },
  { name: "Zeynep Aras", handle: "@zeynepleevde", tag: "Ev", image: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=160&q=85" },
  { name: "Ceren Şahin", handle: "@cerenskin", tag: "Güzellik", image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=160&q=85" }
];
const products = [
 {id:1,title:"Oversize blazer ceket",creator:"Ayşe Yılmaz",handle:"@ayseylekombin",price:"849,90",old:"1.199,90",rating:"4.9",reviews:248,category:"Giyim",tag:"Çok satan",image:"https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&q=88",tone:"stone"},
 {id:2,title:"Işıltılı günlük bakım seti",creator:"Melisa Kaya",handle:"@melisabeauty",price:"529,90",old:"699,90",rating:"4.8",reviews:186,category:"Kozmetik",tag:"Favori",image:"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900&q=88",tone:"rose"},
 {id:3,title:"Minimal deri omuz çantası",creator:"Elif Demir",handle:"@elifschoice",price:"1.249,00",old:"1.590,00",rating:"4.9",reviews:94,category:"Aksesuar",tag:"Yeni",image:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=88",tone:"sand"},
 {id:4,title:"Dokulu pamuklu gömlek",creator:"Derya Akın",handle:"@deryastyle",price:"679,90",old:"899,90",rating:"4.7",reviews:132,category:"Giyim",tag:"Editör seçimi",image:"https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=900&q=88",tone:"cream"},
 {id:5,title:"Seramik kahve fincanı seti",creator:"Zeynep Aras",handle:"@zeynepleevde",price:"389,90",old:"499,90",rating:"4.9",reviews:76,category:"Ev",tag:"Sınırlı",image:"https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=900&q=88",tone:"sage"},
 {id:6,title:"Günlük nemlendirici krem",creator:"Ceren Şahin",handle:"@cerenskin",price:"459,90",old:"590,00",rating:"4.8",reviews:203,category:"Kozmetik",tag:"Çok sevildi",image:"https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=900&q=88",tone:"ivory"}
];
const categories = ["Tümü","Giyim","Kozmetik","Aksesuar","Ev"];
export default function Home() {
 const [category,setCategory] = useState("Tümü");
 const [query,setQuery] = useState("");
 const [liked,setLiked] = useState<number[]>([]);
 const [bag,setBag] = useState<number[]>([]);
 const [mobileOpen,setMobileOpen] = useState(false);
 const filtered = useMemo(()=>products.filter(p=>(category==="Tümü"||p.category===category)&& (p.title+p.creator+p.category).toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr"))),[category,query]);
 const toggleLike=(id:number)=>setLiked(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]);
 return <main>
  <div className="topline"><span>Seçtiklerin, güvencemiz altında.</span><span className="toplink"><ShieldCheck size={13}/> Güvenli alışveriş hakkında <ArrowUpRight size={12}/></span></div>
  <header className="header">
   <button className="mobileMenu" onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Menüyü aç">{mobileOpen?<X/>:<Menu/>}</button>
   <a className="logo" href="#"><span className="logoMark">b.</span>buldabul</a>
   <nav className={mobileOpen?"nav open":"nav"}><a className="active" href="#kesfet">Keşfet</a><a href="#ureticiler">İçerik üreticileri</a><a href="#guven">Nasıl çalışır?</a></nav>
   <div className="headActions"><button className="iconBtn" aria-label="Favoriler"><Heart size={19}/><i>{liked.length||""}</i></button><button className="bagBtn" aria-label="Sepet"><ShoppingBag size={18}/><span>Sepet</span><b>{bag.length}</b></button></div>
  </header>
  <section className="hero" id="kesfet">
   <div className="heroCopy"><div className="eyebrow"><span/> SOSYALİN SEÇTİKLERİ</div><h1>Gördüğün ürün.<br/><em>Güvendiğin</em> yer.</h1><p>Sevdiğin içerik üreticilerinin keşfettiği ürünleri, tek bir güvenli alışveriş deneyiminde buluşturuyoruz.</p><a href="#urunler" className="primaryBtn">Keşfetmeye başla <ArrowUpRight size={16}/></a><div className="heroTrust"><ShieldCheck size={16}/><span>Güvenli ödeme</span><span className="trustDot">·</span><span>Şeffaf satıcılar</span></div></div>
   <div className="heroVisual"><div className="heroImage"><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1100&q=90" alt="Stil ve moda seçkisi"/><div className="imageCaption"><span className="captionPlay"><Play size={13} fill="currentColor"/></span><span><b>Günün seçkisi</b><small>Ayşe'nin favorileri</small></span><ArrowUpRight size={17}/></div></div><div className="floatingNote"><span className="noteIcon"><ShieldCheck size={17}/></span><span><b>İçin rahat olsun.</b><small>Alışverişin koruma altında.</small></span></div><div className="heroIndex">01 <span/> 04</div></div>
  </section>
  <section className="creatorSection" id="ureticiler"><div className="sectionHead"><div><div className="eyebrow">TOPLULUĞUMUZ</div><h2>Seçkisine güvendiklerin</h2></div><a href="#urunler" className="textLink">Tümünü gör <ArrowUpRight size={15}/></a></div><div className="creatorRail">{creators.map((c,i)=><a className="creator" href="#urunler" key={c.handle}><div className="creatorPhoto"><img src={c.image} alt={c.name}/>{i<4&&<span className="verified"><Check size={10}/></span>}</div><b>{c.name}</b><small>{c.handle}</small></a>)}</div></section>
  <section className="productSection" id="urunler"><div className="sectionHead productHeading"><div><div className="eyebrow">ÖZENLE SEÇİLDİ</div><h2>Şimdi keşfet</h2><p>İçerik üreticilerinin önerdiği, topluluğun sevdiği ürünler.</p></div><button className="filterBtn"><SlidersHorizontal size={16}/> Filtrele <ChevronDown size={14}/></button></div>
   <div className="categoryBar">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?"selected":""}>{c}</button>)}<div className="searchField"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Ürün veya üretici ara"/></div></div>
   <div className="productGrid">{filtered.map(p=><article className="productCard" key={p.id}><div className="productImage"><img src={p.image} alt={p.title}/><span className="productTag">{p.tag}</span><button className={liked.includes(p.id)?"likeBtn liked":"likeBtn"} onClick={()=>toggleLike(p.id)} aria-label="Favoriye ekle"><Heart size={18} fill={liked.includes(p.id)?"currentColor":"none"}/></button><button className="quickAdd" onClick={()=>setBag(v=>[...v,p.id])}>Sepete ekle <span>+</span></button></div><div className="productMeta"><span>{p.category}</span><span className="rating">★ {p.rating} <small>({p.reviews})</small></span></div><h3>{p.title}</h3><a className="byCreator" href="#ureticiler"> @{p.handle.replace("@","")} <span>·</span> {p.creator}</a><div className="priceLine"><b>{p.price} TL</b><del>{p.old} TL</del></div></article>)}</div>
   {filtered.length===0&&<div className="emptyState">Aradığın ürün bulunamadı. Başka bir kelime deneyebilirsin.</div>}
   <div className="moreWrap"><button className="outlineBtn" onClick={()=>{setCategory("Tümü");setQuery("");}}>Tüm ürünleri keşfet <ArrowUpRight size={15}/></button></div>
  </section>
  <section className="assurance" id="guven"><div className="assuranceMark"><ShieldCheck size={26}/></div><div><div className="eyebrow">BULDABUL GÜVENCESİ</div><h2>Keşfetmek güzel.<br/><em>Güvende hissetmek</em> daha güzel.</h2></div><p>Satın alma deneyimini şeffaf ve güvenli hale getiriyoruz. Ne aldığını, kimden aldığını bil; kararını gönül rahatlığıyla ver.</p><a href="#kesfet" className="assuranceLink">Güvenceyi tanı <ArrowUpRight size={16}/></a></section>
  <footer><a className="logo" href="#"><span className="logoMark">b.</span>buldabul</a><span>İyi seçimler, iyi hissettirir.</span><div><a href="#guven">Yardım</a><a href="#guven">Güvenli alışveriş</a><a href="#guven">İletişim</a></div><small>© 2026 buldabul</small></footer>
 </main>;
}