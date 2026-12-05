export const categories = ["Kadın","Erkek","Anne & Çocuk","Ev & Yaşam","Süpermarket","Kozmetik","Ayakkabı & Çanta","Elektronik","Spor & Outdoor","Saat & Aksesuar"];
export const categoryIcons = [
  ["Kadın","https://images.unsplash.com/photo-1483985988355-763728e1935b?w=160"],
  ["Erkek","https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=160"],
  ["Çocuk","https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=160"],
  ["Ev","https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=160"],
  ["Elektronik","https://images.unsplash.com/photo-1498049794561-7780e7231661?w=160"],
  ["Kozmetik","https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=160"],
  ["Spor","https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=160"],
  ["Aksesuar","https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=160"],
  ["Süpermarket","https://images.unsplash.com/photo-1542838132-92c53300491e?w=160"],
  ["Yeni Gelenler","https://images.unsplash.com/photo-1483985988355-763728e1935b?w=160"],
  ["Çok Satanlar","https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=160"],
  ["İndirimdekiler","https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=160"]
] as const;
export const banners = [
  {eyebrow:"BULDABUL'DA ÖNE ÇIKANLAR",title:"İçerik Üreticilerinin\nSeçtikleri",desc:"Favori içerik üreticilerinin seçtiği ürünleri keşfet.",cta:"Keşfetmeye Başla",bg:"linear-gradient(110deg,#ffb15b 0%,#f27a1a 55%,#e85d22 100%)"},
  {eyebrow:"SEZON FIRSATLARI",title:"Kış Sezonunda\n%50'ye Varan İndirim",desc:"Yeni sezonun favorileri avantajlı fiyatlarla.",cta:"Fırsatları Gör",bg:"linear-gradient(110deg,#f6b2a2,#e56b57 58%,#a93c4d)"},
  {eyebrow:"YENİ SEZON",title:"Tarzını Baştan\nYarat",desc:"Günün her anına eşlik edecek parçalar.",cta:"Modayı Keşfet",bg:"linear-gradient(110deg,#d7c7f2,#9275c8 58%,#57468f)"},
  {eyebrow:"TEKNOLOJİ GÜNLERİ",title:"Teknolojide\nFırsat Zamanı",desc:"Hayatını kolaylaştıran teknolojiler burada.",cta:"Ürünleri İncele",bg:"linear-gradient(110deg,#9ad8e5,#398eaa 58%,#24516f)"},
  {eyebrow:"BULDABUL AVANTAJI",title:"Ücretsiz Kargo\nFırsatı",desc:"Seçili ürünlerde kargo bizden.",cta:"Alışverişe Başla",bg:"linear-gradient(110deg,#b7dfc7,#5da987 58%,#34745c)"}
];
export type Product = {id:number;brand:string;name:string;price:number;oldPrice:number;rating:string;reviews:string;image:string;badge:string;free?:boolean;influencer?:boolean;verified?:boolean};
const images = [
 "photo-1542291026-7eec264c27ff","photo-1523275335684-37898b6baf30","photo-1529139574466-a303027c1d8b",
 "photo-1543163521-1bf539c55dd2","photo-1505740420928-5e560c06d30e","photo-1526170375885-4d8ecf77b99f",
 "photo-1572635196237-14b3f281503f","photo-1584917865442-de89df76afd3","photo-1548036328-c9fa89d128fa",
 "photo-1526170375885-4d8ecf77b99f","photo-1542291026-7eec264c27ff","photo-1523275335684-37898b6baf30"
];
const names = ["Günlük Sneaker","Minimal Kol Saati","Oversize Basic Tişört","Kadın Günlük Ayakkabı","Kablosuz Kulaklık","Kompakt Fotoğraf Makinesi","Retro Güneş Gözlüğü","Şık Omuz Çantası","Deri Görünümlü Çanta","Anında Baskı Kamera","Sportif Sneaker","Klasik Saat"];
export const products: Product[] = images.map((img,i)=>({id:i+1,brand:["NOVA","MOMENT","ELIF STUDIO","URBAN","SOUNDUP","PIXEL","VISTA","MIRA","MIRA","PIXEL","NOVA","MOMENT"][i],name:names[i],price:[1249.9,899,449.9,1399,799.9,2499,599,1149,999,2899,1199,1049][i],oldPrice:[1699,1199,599,1799,1099,3199,799,1499,1299,3499,1599,1399][i],rating:["4.8","4.6","4.9","4.7","4.5","4.8"][i%6],reviews:["1.284","386","2.041","728","542","193"][i%6],image:"https://images.unsplash.com/"+img+"?auto=format&fit=crop&w=600&q=80",badge:i%3===0?"İçerik Üreticisi Ürünü":i%3===1?"%25 İndirim":"Kargo Bedava",free:i%3===2,influencer:i%3===0,verified:i%3===0}));
export const influencers = [
 ["elifmoda","Elif Yılmaz","1.2M","photo-1534528741775-53994a69daeb"],
 ["mertstil","Mert Kaya","842B","photo-1500648767791-00dcc994a43e"],
 ["aysebeauty","Ayşe Demir","765B","photo-1531123897727-8f129e1688ce"],
 ["denizhome","Deniz Aksoy","612B","photo-1506794778202-cad84cf45f1d"],
 ["selinlife","Selin Aras","598B","photo-1544005313-94ddf0286df2"],
 ["kaanfit","Kaan Yıldız","486B","photo-1507003211169-0a1dd7228f2d"],
 ["melisstyle","Melis Can","421B","photo-1524504388940-b1c1722653e1"],
 ["berkaytech","Berkay Şen","389B","photo-1519085360753-af0119f7cbe7"]
] as const;
export const videos = [
 {user:"@elifmoda",name:"Elif'in favori kombini",product:"Oversize Basic Tişört",price:"449,90 TL",likes:"12,8B",comments:"284",tag:"YENİ",image:"photo-1529139574466-a303027c1d8b",avatar:"photo-1534528741775-53994a69daeb",video:"https://videos.pexels.com/video-files/8311919/8311919-hd_1080_1920_25fps.mp4"},
 {user:"@mertstil",name:"Her güne uygun sneaker",product:"Günlük Sneaker",price:"1.249,90 TL",likes:"8,4B",comments:"196",tag:"CANLI",image:"photo-1542291026-7eec264c27ff",avatar:"photo-1500648767791-00dcc994a43e",video:"https://videos.pexels.com/video-files/8308000/8308000-hd_1080_1920_25fps.mp4"},
 {user:"@aysebeauty",name:"Makyaj çantamın olmazsa olmazı",product:"Günlük bakım seti",price:"329,90 TL",likes:"6,1B",comments:"142",tag:"YENİ",image:"photo-1596462502278-27bfdc403348",avatar:"photo-1531123897727-8f129e1688ce",video:"https://videos.pexels.com/video-files/8311915/8311915-hd_1080_1920_25fps.mp4"},
 {user:"@denizhome",name:"Evimde küçük dokunuşlar",product:"Dekoratif ev aksesuarı",price:"599,90 TL",likes:"4,9B",comments:"98",tag:"YENİ",image:"photo-1616486338812-3dadae4b4ace",avatar:"photo-1506794778202-cad84cf45f1d",video:"https://videos.pexels.com/video-files/7679838/7679838-hd_1080_1920_25fps.mp4"},
 {user:"@selinlife",name:"Çantamda neler var?",product:"Günlük Omuz Çantası",price:"1.149,90 TL",likes:"9,2B",comments:"321",tag:"CANLI",image:"photo-1548036328-c9fa89d128fa",avatar:"photo-1544005313-94ddf0286df2",video:"https://videos.pexels.com/video-files/8308011/8308011-hd_1080_1920_25fps.mp4"},
 {user:"@kaanfit",name:"Antrenman motivasyonu",product:"Spor koleksiyonu",price:"799,90 TL",likes:"3,7B",comments:"76",tag:"YENİ",image:"photo-1517836357463-d25dfeac3438",avatar:"photo-1507003211169-0a1dd7228f2d",video:"https://videos.pexels.com/video-files/7679422/7679422-hd_1080_1920_25fps.mp4"},
 {user:"@melisstyle",name:"Haftanın stil önerisi",product:"Yeni sezon kombin",price:"899,90 TL",likes:"7,5B",comments:"203",tag:"YENİ",image:"photo-1483985988355-763728e1935b",avatar:"photo-1524504388940-b1c1722653e1",video:"https://videos.pexels.com/video-files/8308000/8308000-hd_1080_1920_25fps.mp4"},
 {user:"@berkaytech",name:"Masaüstü setup önerim",product:"Kablosuz Kulaklık",price:"799,90 TL",likes:"5,3B",comments:"117",tag:"YENİ",image:"photo-1505740420928-5e560c06d30e",avatar:"photo-1519085360753-af0119f7cbe7",video:"https://videos.pexels.com/video-files/8311915/8311915-hd_1080_1920_25fps.mp4"}
] as const;
export const brands = [
 {name:"Nike",logo:"https://cdn.simpleicons.org/nike/111111"},
 {name:"Adidas",logo:"https://cdn.simpleicons.org/adidas/111111"},
 {name:"Puma",logo:"https://cdn.simpleicons.org/puma/111111"},
 {name:"Zara",logo:"https://cdn.simpleicons.org/zara/111111"},
 {name:"H&M",logo:"https://cdn.simpleicons.org/hm/111111"},
 {name:"Samsung",logo:"https://cdn.simpleicons.org/samsung/111111"},
 {name:"Apple",logo:"https://cdn.simpleicons.org/apple/111111"},
 {name:"Sony",logo:"https://cdn.simpleicons.org/sony/111111"},
 {name:"Levi's",logo:"https://cdn.simpleicons.org/levis/111111"},
 {name:"IKEA",logo:"https://cdn.simpleicons.org/ikea/111111"},
 {name:"Philips",logo:"https://cdn.simpleicons.org/philips/111111"},
 {name:"Puma Sport",logo:"https://cdn.simpleicons.org/puma/111111"}
];