"use client";

import { useMemo, useState } from "react";
import {
  Search, Heart, ShoppingBag, Menu, X, ShieldCheck, ChevronRight, ChevronLeft,
  UserRound, House, Grid2X2, Play, Star, Plus, Minus, Trash2, ArrowLeft,
  SlidersHorizontal, Instagram, Check, ArrowUpRight, Package, Headphones,
  CreditCard, MapPin, Clock3, Sparkles, BadgeCheck
} from "lucide-react";

type Product = {
  id: number; title: string; creator: string; handle: string; price: number;
  oldPrice: number; rating: number; reviews: number; category: string;
  badge: string; image: string; color: string; description: string;
};

const creators = [
  { name: "Ayşe Yılmaz", handle: "@ayseylekombin", niche: "Moda & stil", followers: "248 bin", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&q=85" },
  { name: "Melisa Kaya", handle: "@melisabeauty", niche: "Güzellik", followers: "186 bin", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=240&q=85" },
  { name: "Elif Demir", handle: "@elifschoice", niche: "Yaşam", followers: "124 bin", image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=240&q=85" },
  { name: "Derya Akın", handle: "@deryastyle", niche: "Moda", followers: "98 bin", image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=240&q=85" },
  { name: "Zeynep Aras", handle: "@zeynepleevde", niche: "Ev & yaşam", followers: "82 bin", image: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=240&q=85" },
  { name: "Ceren Şahin", handle: "@cerenskin", niche: "Cilt bakımı", followers: "76 bin", image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=240&q=85" }
];

const products: Product[] = [
  { id: 1, title: "Oversize blazer ceket", creator: "Ayşe Yılmaz", handle: "@ayseylekombin", price: 849.90, oldPrice: 1199.90, rating: 4.9, reviews: 248, category: "Giyim", badge: "Çok satan", image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&q=88", color: "Taş", description: "Günlük kombinlerden özel davetlere kadar her stile uyum sağlayan, rahat kalıplı zamansız blazer." },
  { id: 2, title: "Işıltılı günlük bakım seti", creator: "Melisa Kaya", handle: "@melisabeauty", price: 529.90, oldPrice: 699.90, rating: 4.8, reviews: 186, category: "Kozmetik", badge: "Favori", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900&q=88", color: "Pembe", description: "Bakım rutinine kolayca ekleyebileceğin günlük bakım seçkisi." },
  { id: 3, title: "Minimal deri omuz çantası", creator: "Elif Demir", handle: "@elifschoice", price: 1249, oldPrice: 1590, rating: 4.9, reviews: 94, category: "Aksesuar", badge: "Yeni", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=88", color: "Kahve", description: "Günün her anında yanında taşıyabileceğin sade ve kullanışlı bir tasarım." },
  { id: 4, title: "Dokulu pamuklu gömlek", creator: "Derya Akın", handle: "@deryastyle", price: 679.90, oldPrice: 899.90, rating: 4.7, reviews: 132, category: "Giyim", badge: "Editör seçimi", image: "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=900&q=88", color: "Krem", description: "Yumuşak dokusu ve sade görünümüyle gardırobun temel parçalarından." },
  { id: 5, title: "Seramik kahve fincanı seti", creator: "Zeynep Aras", handle: "@zeynepleevde", price: 389.90, oldPrice: 499.90, rating: 4.9, reviews: 76, category: "Ev & yaşam", badge: "Sınırlı", image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=900&q=88", color: "Adaçayı", description: "Kahve molalarına küçük bir keyif katmak için el yapımı hissi veren seramik set." },
  { id: 6, title: "Günlük nemlendirici krem", creator: "Ceren Şahin", handle: "@cerenskin", price: 459.90, oldPrice: 590, rating: 4.8, reviews: 203, category: "Kozmetik", badge: "Çok sevildi", image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=900&q=88", color: "Beyaz", description: "Günlük bakım rutininde kullanabileceğin hafif dokulu nemlendirici." },
  { id: 7, title: "Keten karışımlı yaz elbisesi", creator: "Ayşe Yılmaz", handle: "@ayseylekombin", price: 999, oldPrice: 1399, rating: 4.8, reviews: 118, category: "Giyim", badge: "Ayşe'nin seçimi", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=900&q=88", color: "Kum", description: "Sıcak günlerde hafif ve zahmetsiz bir görünüm için." },
  { id: 8, title: "Doğal taşlı kolye", creator: "Elif Demir", handle: "@elifschoice", price: 319.90, oldPrice: 449.90, rating: 4.9, reviews: 61, category: "Aksesuar", badge: "Yeni", image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=900&q=88", color: "Altın", description: "Minimal kombinleri tamamlayan zarif bir aksesuar." },
  { id: 9, title: "Minimal masa lambası", creator: "Zeynep Aras", handle: "@zeynepleevde", price: 749, oldPrice: 990, rating: 4.7, reviews: 43, category: "Ev & yaşam", badge: "Seçki", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&q=88", color: "Krem", description: "Yaşam alanlarına yumuşak bir ışık ve sade bir karakter katar." },
  { id: 10, title: "Günlük bakım yağı", creator: "Melisa Kaya", handle: "@melisabeauty", price: 289.90, oldPrice: 369.90, rating: 4.8, reviews: 89, category: "Kozmetik", badge: "Melisa öneriyor", image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=900&q=88", color: "Amber", description: "Bakım rutinini tamamlayan pratik günlük bakım ürünü." },
  { id: 11, title: "Yumuşak dokulu triko", creator: "Derya Akın", handle: "@deryastyle", price: 589.90, oldPrice: 799.90, rating: 4.6, reviews: 57, category: "Giyim", badge: "Sezon favorisi", image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900&q=88", color: "Gri", description: "Mevsim geçişlerinde kolayca kombinleyebileceğin rahat triko." },
  { id: 12, title: "Günlük çapraz çanta", creator: "Elif Demir", handle: "@elifschoice", price: 899, oldPrice: 1199, rating: 4.9, reviews: 72, category: "Aksesuar", badge: "Çok satan", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=900&q=88", color: "Siyah", description: "Günlük ihtiyaçların için hafif ve fonksiyonel çanta." }
];

const categories = ["Tümü", "Giyim", "Kozmetik", "Aksesuar", "Ev & yaşam"];
const money = (n: number) => n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";

export default function Home() {
  const [view, setView] = useState<"home" | "category" | "detail" | "cart" | "account" | "creator" | "favorites">("home");
  const [category, setCategory] = useState("Tümü");
  const [query, setQuery] = useState("");
  const [liked, setLiked] = useState<number[]>([]);
  const [bag, setBag] = useState<{id:number; qty:number}[]>([]);
  const [selected, setSelected] = useState<Product>(products[0]);
  const [activeCreator, setActiveCreator] = useState(creators[0]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [sort, setSort] = useState("Önerilen");
  const [toast, setToast] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = products.filter(p => (category === "Tümü" || p.category === category) && (p.title + p.creator + p.category).toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr")));
    if (view === "favorites") list = list.filter(p => liked.includes(p.id));
    if (view === "creator") list = list.filter(p => p.handle === activeCreator.handle);
    if (sort === "Fiyat artan") list = [...list].sort((a,b)=>a.price-b.price);
    if (sort === "Fiyat azalan") list = [...list].sort((a,b)=>b.price-a.price);
    if (sort === "En yüksek puan") list = [...list].sort((a,b)=>b.rating-a.rating);
    return list;
  }, [category, query, liked, view, activeCreator, sort]);

  const bagCount = bag.reduce((n, item) => n + item.qty, 0);
  const bagTotal = bag.reduce((n, item) => n + (products.find(p=>p.id===item.id)?.price || 0) * item.qty, 0);
  const notify = (message:string) => { setToast(message); window.setTimeout(()=>setToast(""), 2200); };
  const addToBag = (id:number) => { setBag(v=>v.some(x=>x.id===id)?v.map(x=>x.id===id?{...x,qty:x.qty+1}:x):[...v,{id,qty:1}]); notify("Ürün sepetine eklendi"); };
  const changeQty = (id:number, delta:number) => setBag(v=>v.map(x=>x.id===id?{...x,qty:x.qty+delta}:x).filter(x=>x.qty>0));
  const openCategory = (c:string) => { setCategory(c); setQuery(""); setView("category"); window.scrollTo({top:0,behavior:"smooth"}); };
  const openProduct = (p:Product) => { setSelected(p); setView("detail"); window.scrollTo({top:0,behavior:"smooth"}); };
  const openCreator = (handle:string) => { const c=creators.find(x=>x.handle===handle); if(c){setActiveCreator(c);setView("creator");setCategory("Tümü");setQuery("");window.scrollTo({top:0,behavior:"smooth"});} };
  const goHome = () => { setView("home");setCategory("Tümü");setQuery("");window.scrollTo({top:0,behavior:"smooth"}); };

  const ProductCard = ({p}:{p:Product}) => <article className="productCard">
    <button className="productPhoto" onClick={()=>openProduct(p)} aria-label={p.title}>
      <img src={p.image} alt={p.title}/><span className="productBadge">{p.badge}</span>
    </button>
    <button className={"favoriteBtn "+(liked.includes(p.id)?"isLiked":"")} onClick={()=>setLiked(v=>v.includes(p.id)?v.filter(x=>x!==p.id):[...v,p.id])} aria-label="Favoriye ekle"><Heart size={18} fill={liked.includes(p.id)?"currentColor":"none"}/></button>
    <button className="addQuick" onClick={()=>addToBag(p.id)}><Plus size={15}/> Sepete ekle</button>
    <div className="productInfo">
      <button className="creatorMini" onClick={()=>openCreator(p.handle)}>{p.creator} <BadgeCheck size={12}/></button>
      <button className="productName" onClick={()=>openProduct(p)}>{p.title}</button>
      <div className="productRating"><span><Star size={12} fill="currentColor"/> {p.rating}</span><small>({p.reviews})</small><i>·</i><small>{p.category}</small></div>
      <div className="productPrices"><b>{money(p.price)}</b><del>{money(p.oldPrice)}</del></div>
    </div>
  </article>;

  return <main className="siteShell">
    <div className="announcement"><span>İlhamını keşfet, güvenle alışveriş yap.</span><span><ShieldCheck size={13}/> Buldabul alışveriş deneyimi</span></div>
    <header className="mainHeader">
      <button className="mobileMenuBtn" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Menü">{mobileMenu?<X/>:<Menu/>}</button>
      <button className="brand" onClick={goHome}><span className="brandMark">b</span><span>buldabul</span></button>
      <div className="desktopSearch"><Search size={18}/><input value={query} onChange={e=>{setQuery(e.target.value);setView("category");}} onFocus={()=>setSearchOpen(true)} placeholder="Ürün, kategori veya içerik üreticisi ara"/>{query&&<button onClick={()=>setQuery("")}><X size={15}/></button>}</div>
      <div className="headerActions">
        <button className="headerAction" onClick={()=>setView("account")}><UserRound/><span>Hesabım</span></button>
        <button className="headerAction" onClick={()=>setView("favorites")}><Heart/><span>Favorilerim</span>{liked.length>0&&<i>{liked.length}</i>}</button>
        <button className="headerAction cartAction" onClick={()=>setView("cart")}><ShoppingBag/><span>Sepetim</span>{bagCount>0&&<i>{bagCount}</i>}</button>
      </div>
    </header>
    <nav className={"categoryNav "+(mobileMenu?"navVisible":"")}>
      <button onClick={()=>openCategory("Tümü")} className={category==="Tümü"?"navActive":""}>Tüm ürünler</button>
      {categories.slice(1).map(c=><button key={c} onClick={()=>openCategory(c)} className={category===c?"navActive":""}>{c}</button>)}
      <button onClick={()=>{setView("creator");setActiveCreator(creators[0]);}} className="creatorNav">İçerik üreticileri <ChevronRight size={14}/></button>
    </nav>

    {view==="home" && <>
      <section className="heroBanner">
        <div className="heroText"><div className="heroEyebrow"><span/> SOSYALİN SEÇTİKLERİ</div><h1>Beğendiğin yerde.<br/><em>Güvenle</em> alışverişte.</h1><p>Sevdiğin içerik üreticilerinin keşfettiği ürünler, şimdi Buldabul’da.</p><button className="heroButton" onClick={()=>openCategory("Tümü")}>Alışverişe başla <ArrowUpRight size={17}/></button><div className="heroProof"><ShieldCheck size={16}/> Şeffaf mağazalar <i/> Güven odaklı alışveriş</div></div>
        <div className="heroImageWrap"><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&q=90" alt="Buldabul stil seçkisi"/><div className="heroImageLabel"><span className="playCircle"><Play size={13} fill="currentColor"/></span><span><b>Haftanın seçkisi</b><small>Ayşe'nin favorileri</small></span><ArrowUpRight size={17}/></div><div className="heroFloating"><ShieldCheck size={18}/><span><b>İçin rahat olsun.</b><small>Alışverişte şeffaflık önceliğimiz.</small></span></div></div>
      </section>
      <section className="benefitStrip"><div><ShieldCheck/><span><b>Güven odaklı alışveriş</b><small>Şeffaf ürün ve mağaza bilgileri</small></span></div><div><Package/><span><b>Tek yerde keşfet</b><small>Favori üreticilerinin seçkileri</small></span></div><div><Headphones/><span><b>Destek yanında</b><small>İhtiyaç duyduğunda yardım</small></span></div></section>
      <section className="creatorSection">
        <div className="sectionTitle"><div><span className="sectionKicker">SENİN İÇİN SEÇTİLER</span><h2>Favori içerik üreticilerin</h2></div><button className="seeAll" onClick={()=>{setView("creator");setActiveCreator(creators[0]);}}>Tümünü gör <ChevronRight size={16}/></button></div>
        <div className="creatorScroller">{creators.map(c=><button className="creatorTile" key={c.handle} onClick={()=>openCreator(c.handle)}><span className="creatorAvatar"><img src={c.image} alt={c.name}/><i><Check size={10}/></i></span><b>{c.name}</b><small>{c.niche}</small></button>)}</div>
      </section>
      <section className="promoBand"><div><span className="sectionKicker">BULDABUL'DA KEŞFET</span><h2>İlham veren seçimler,<br/>tek bir alışveriş deneyimi.</h2><p>Moda, güzellik, aksesuar ve yaşam ürünleri.</p><button onClick={()=>openCategory("Tümü")}>Seçkiyi keşfet <ArrowUpRight size={15}/></button></div><div className="promoVisual"><img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900&q=85" alt="Sezon seçkisi"/></div></section>
      <section className="catalogSection">
        <div className="sectionTitle"><div><span className="sectionKicker">TOPLULUĞUN SEVDİKLERİ</span><h2>Şimdi öne çıkanlar</h2><p>İçerik üreticilerinin seçtiği ürünlere göz at.</p></div><button className="seeAll" onClick={()=>openCategory("Tümü")}>Tüm ürünler <ChevronRight size={16}/></button></div>
        <div className="homeProductGrid">{products.slice(0,8).map(p=><ProductCard key={p.id} p={p}/>)}</div>
      </section>
      <section className="trustBanner"><div className="trustIcon"><ShieldCheck size={27}/></div><div><span className="sectionKicker">BULDABUL GÜVENCESİ</span><h2>Alışverişte güven, her şeyden önce gelir.</h2><p>Ürün ve mağaza bilgilerini açıkça gör. Alışveriş kararını bilinçle ver.</p></div><button onClick={()=>notify("Güvenli alışveriş bilgilendirmesi yakında.")}>Nasıl çalışır? <ArrowUpRight size={16}/></button></section>
    </>}

    {(view==="category"||view==="favorites"||view==="creator") && <section className="listingPage">
      {view==="creator" ? <div className="creatorProfile"><img src={activeCreator.image} alt={activeCreator.name}/><div><span className="sectionKicker">BULDABUL İÇERİK ÜRETİCİSİ</span><h1>{activeCreator.name} <BadgeCheck size={21}/></h1><p>{activeCreator.handle} · {activeCreator.niche}</p><small>{activeCreator.followers} takipçi · Özenle seçtiği ürünler</small></div><button onClick={()=>notify("Instagram profili yakında.")}><Instagram size={16}/> Profili gör</button></div> : <div className="listingHeading"><div><span className="sectionKicker">{view==="favorites"?"SENİN SEÇKİN":"BULDABUL MAĞAZA"}</span><h1>{view==="favorites"?"Favorilerim":category==="Tümü"?"Tüm ürünler":category}</h1><p>{view==="favorites"?"Kaydettiğin ürünler burada.":"Aradığın ürünü kolayca bul, güvenle keşfet."}</p></div><div className="sortSelect"><SlidersHorizontal size={16}/><select value={sort} onChange={e=>setSort(e.target.value)}><option>Önerilen</option><option>Fiyat artan</option><option>Fiyat azalan</option><option>En yüksek puan</option></select></div></div>}
      {view!=="creator"&&<div className="listingChips">{categories.map(c=><button key={c} className={category===c?"chipSelected":""} onClick={()=>openCategory(c)}>{c}</button>)}</div>}
      <div className="listingCount">{filtered.length} ürün listeleniyor</div>
      {filtered.length>0?<div className="listingGrid">{filtered.map(p=><ProductCard key={p.id} p={p}/>)}</div>:<div className="emptyListing"><Heart size={30}/><h3>Henüz favorin yok</h3><p>Beğendiğin ürünleri kalp simgesine dokunarak kaydedebilirsin.</p><button onClick={goHome}>Ürünleri keşfet</button></div>}
    </section>}

    {view==="detail" && <section className="detailPage"><button className="backLink" onClick={()=>setView("category")}><ArrowLeft size={16}/> Ürünlere dön</button><div className="detailLayout"><div className="detailPhoto"><img src={selected.image} alt={selected.title}/><span>{selected.badge}</span></div><div className="detailContent"><span className="sectionKicker">{selected.category.toLocaleUpperCase("tr")}</span><h1>{selected.title}</h1><button className="detailCreator" onClick={()=>openCreator(selected.handle)}><BadgeCheck size={16}/> {selected.creator} <span>{selected.handle}</span><ChevronRight size={15}/></button><div className="detailRating"><Star size={15} fill="currentColor"/> {selected.rating} <span>({selected.reviews} değerlendirme)</span></div><div className="detailPrice">{money(selected.price)} <del>{money(selected.oldPrice)}</del></div><p className="detailDescription">{selected.description}</p><div className="detailSpec"><span>Renk</span><b>{selected.color}</b></div><div className="detailActions"><button className="detailAdd" onClick={()=>addToBag(selected.id)}>Sepete ekle <ShoppingBag size={17}/></button><button className={"detailLike "+(liked.includes(selected.id)?"isLiked":"")} onClick={()=>setLiked(v=>v.includes(selected.id)?v.filter(x=>x!==selected.id):[...v,selected.id])}><Heart size={19} fill={liked.includes(selected.id)?"currentColor":"none"}/></button></div><div className="detailAssurance"><ShieldCheck size={19}/><span><b>Buldabul alışveriş deneyimi</b><small>Satıcı ve ürün bilgilerini satın almadan önce incele.</small></span></div></div></div></section>}

    {view==="cart" && <section className="cartPage"><div className="pageTitle"><span className="sectionKicker">ALIŞVERİŞİN</span><h1>Sepetim <small>({bagCount} ürün)</small></h1></div>{bag.length===0?<div className="emptyListing"><ShoppingBag size={32}/><h3>Sepetinde henüz ürün yok</h3><p>Beğendiğin ürünleri keşfetmeye başla.</p><button onClick={goHome}>Alışverişe başla</button></div>:<div className="cartLayout"><div className="cartItems">{bag.map(item=>{const p=products.find(x=>x.id===item.id)!;return <article className="cartItem" key={p.id}><img src={p.image} alt={p.title}/><div className="cartItemInfo"><button onClick={()=>openProduct(p)}>{p.title}</button><small>{p.creator}</small><b>{money(p.price)}</b><div className="qtyControl"><button onClick={()=>changeQty(p.id,-1)}><Minus size={13}/></button><span>{item.qty}</span><button onClick={()=>changeQty(p.id,1)}><Plus size={13}/></button></div></div><button className="removeItem" onClick={()=>setBag(v=>v.filter(x=>x.id!==p.id))}><Trash2 size={17}/></button></article>})}</div><aside className="cartSummary"><h3>Sipariş özeti</h3><div><span>Ürün toplamı</span><b>{money(bagTotal)}</b></div><div><span>Kargo</span><b>Sonraki adımda</b></div><hr/><div className="totalLine"><span>Toplam</span><b>{money(bagTotal)}</b></div><button onClick={()=>notify("Ödeme adımı henüz aktif değil.")}>Alışverişi tamamla <ChevronRight size={17}/></button><small><ShieldCheck size={14}/> Güvenli alışveriş deneyimi</small></aside></div>}</section>}

    {view==="account" && <section className="accountPage"><div className="pageTitle"><span className="sectionKicker">BULDABUL</span><h1>Hesabım</h1><p>Alışveriş deneyimini tek yerden yönet.</p></div><div className="accountGrid">{[{icon:<UserRound/>,title:"Kişisel bilgiler",desc:"Profil ve iletişim bilgilerin"},{icon:<Package/>,title:"Siparişlerim",desc:"Sipariş geçmişin ve durumları"},{icon:<MapPin/>,title:"Adreslerim",desc:"Teslimat adreslerini yönet"},{icon:<CreditCard/>,title:"Ödeme yöntemleri",desc:"Kayıtlı ödeme seçenekleri"},{icon:<Heart/>,title:"Favorilerim",desc:"Kaydettiğin ürünler"},{icon:<Headphones/>,title:"Yardım merkezi",desc:"Soruların ve destek"}].map((x,i)=><button className="accountCard" key={x.title} onClick={()=>i===4?setView("favorites"):notify("Bu hesap alanı yakında aktif olacak.")}><span>{x.icon}</span><div><b>{x.title}</b><small>{x.desc}</small></div><ChevronRight size={17}/></button>)}</div></section>}

    <footer className="siteFooter"><div className="footerTop"><button className="brand" onClick={goHome}><span className="brandMark">b</span><span>buldabul</span></button><p>İlhamını keşfet. Güvenle alışveriş yap.</p><div className="footerSocial"><Instagram size={17}/></div></div><div className="footerLinks"><div><b>Buldabul</b><a onClick={()=>notify("Hakkımızda sayfası yakında.")}>Hakkımızda</a><a onClick={()=>notify("İletişim sayfası yakında.")}>İletişim</a><a onClick={()=>notify("İçerik üreticisi başvuruları yakında.")}>Mağazanı aç</a></div><div><b>Yardım</b><a onClick={()=>notify("Yardım merkezi yakında.")}>Sıkça sorulan sorular</a><a onClick={()=>notify("İade bilgileri yakında.")}>İade ve değişim</a><a onClick={()=>notify("Kargo bilgileri yakında.")}>Teslimat bilgileri</a></div><div><b>Güvenli alışveriş</b><a onClick={()=>notify("Güvenli alışveriş bilgileri yakında.")}>Alışveriş ilkeleri</a><a onClick={()=>notify("Gizlilik politikası yakında.")}>Gizlilik</a><a onClick={()=>notify("Kullanım koşulları yakında.")}>Kullanım koşulları</a></div></div><div className="footerBottom"><span>© 2026 Buldabul. Tüm hakları saklıdır.</span><span>İyi seçimler, iyi hissettirir.</span></div></footer>

    <nav className="mobileBottomNav"><button onClick={goHome} className={view==="home"?"bottomActive":""}><House/><span>Ana sayfa</span></button><button onClick={()=>openCategory("Tümü")} className={view==="category"?"bottomActive":""}><Grid2X2/><span>Kategoriler</span></button><button onClick={()=>setView("favorites")} className={view==="favorites"?"bottomActive":""}><Heart/><span>Favoriler</span></button><button onClick={()=>setView("cart")} className={view==="cart"?"bottomActive":""}><ShoppingBag/><span>Sepetim</span>{bagCount>0&&<i>{bagCount}</i>}</button><button onClick={()=>setView("account")} className={view==="account"?"bottomActive":""}><UserRound/><span>Hesabım</span></button></nav>
    {toast&&<div className="toastMessage"><Check size={16}/>{toast}</div>}
    {searchOpen&&query&&<button className="searchDismiss" onClick={()=>setSearchOpen(false)} aria-label="Aramayı kapat"/>}
  </main>;
}
