export type DiscoverProduct = {
 id:number; sellerProductId?:string; name:string; brand:string; image:string; images:string[]; price:number; oldPrice:number; discount:number; stock:number;
 colors:string[]; colorOptions?:{id:string;hex:string;name:string}[]; sizes:string[]; rating:string; reviews:string; category:string; hasOptions:boolean;
};
export type DiscoverVideo = {
 id:number; sellerVideoId?:string; videoUrl:string; posterUrl:string; influencer:{username:string;name:string;avatar:string;followers:string;verified:boolean};
 description:string; hashtags:string[]; likes:number; comments:number; shares:number; badge:"CANLI"|"YENİ"|null;
 audio:string; product:DiscoverProduct;
};
const photo=(id:string,w=900)=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;
const creators=[
 ["elifmoda","Elif Yılmaz","photo-1534528741775-53994a69daeb","1,2 Mn"],
 ["mertstil","Mert Kaya","photo-1500648767791-00dcc994a43e","842 B"],
 ["aysebeauty","Ayşe Demir","photo-1531123897727-8f129e1688ce","765 B"],
 ["denizhome","Deniz Aksoy","photo-1506794778202-cad84cf45f1d","612 B"],
 ["selinlife","Selin Aras","photo-1544005313-94ddf0286df2","598 B"],
 ["kaanfit","Kaan Yıldız","photo-1507003211169-0a1dd7228f2d","486 B"],
 ["melisstyle","Melis Can","photo-1524504388940-b1c1722653e1","421 B"],
 ["berkaytech","Berkay Şen","photo-1519085360753-af0119f7cbe7","389 B"],
 ["eceaksesuar","Ece Aydın","photo-1524250502761-1ac6f2e30d43","315 B"],
 ["baranhome","Baran Demir","photo-1500648767791-00dcc994a43e","284 B"]
] as const;
const product=(id:number,name:string,brand:string,img:string,price:number,oldPrice:number,category:string,colors:string[]=[],sizes:string[]=[]):DiscoverProduct=>({id,name,brand,image:photo(img,500),images:[photo(img,900),photo("photo-1529139574466-a303027c1d8b",900),photo("photo-1483985988355-763728e1935b",900)],price,oldPrice,discount:Math.round((1-price/oldPrice)*100),stock:id%3===0?5:24,colors,sizes,rating:"4.8",reviews:"1.284",category,hasOptions:!!(colors.length||sizes.length)});
const products=[
 product(101,"Oversize pamuklu basic tişört","ELIF STUDIO","photo-1529139574466-a303027c1d8b",449,599,"Moda",["#171717","#e7ded1","#d9a6a6"],["S","M","L","XL"]),
 product(102,"Günlük şehir sneaker","NOVA","photo-1542291026-7eec264c27ff",1249,1699,"Moda",["#f4f4f4","#171717"],["36","37","38","39","40","41"]),
 product(103,"Işıltılı günlük bakım seti","AYŞE BEAUTY","photo-1596462502278-27bfdc403348",329,469,"Kozmetik"),
 product(104,"Minimal dekoratif vazo","DENİZ HOME","photo-1616486338812-3dadae4b4ace",599,799,"Ev"),
 product(105,"Günlük omuz çantası","MIRA","photo-1548036328-c9fa89d128fa",1149,1499,"Aksesuar",["#171717","#a66b45"],[]),
 product(106,"Kablosuz kulaklık","SOUNDUP","photo-1505740420928-5e560c06d30e",799,1099,"Elektronik"),
 product(107,"Retro güneş gözlüğü","VISTA","photo-1572635196237-14b3f281503f",599,799,"Aksesuar",["#171717","#b58b54"],[]),
 product(108,"Keten görünümlü elbise","MELIS","photo-1483985988355-763728e1935b",899,1299,"Moda",["#e9d9c8","#171717"],["S","M","L"]),
 product(109,"Akıllı masa lambası","PIXEL","photo-1507473885765-e6ed057f782c",999,1299,"Elektronik"),
 product(110,"Deri kartlık","MOMENT","photo-1523275335684-37898b6baf30",349,499,"Aksesuar",["#171717","#75452f"],[])
];
export const discoverVideos:DiscoverVideo[]=[
 {id:1,videoUrl:"https://lorem.space/sample-video/sample-10s-vertical-1080x1920.mp4",posterUrl:photo("photo-1529139574466-a303027c1d8b"),influencer:{username:creators[0][0],name:creators[0][1],avatar:photo(creators[0][2],180),followers:creators[0][3],verified:true},description:"Bugün dolabımda en çok kullandığım parçayı gösteriyorum. Yumuşacık dokusu ve her kombine uyumu favorim!",hashtags:["kombin","stil","gununfavorisi"],likes:12800,comments:1284,shares:482,badge:"YENİ",audio:"Orijinal ses - @elifmoda",product:products[0]},
 {id:2,videoUrl:"https://lorem.space/sample-video/sample-10s-vertical-1080x1920.mp4",posterUrl:photo("photo-1542291026-7eec264c27ff"),influencer:{username:creators[1][0],name:creators[1][1],avatar:photo(creators[1][2],180),followers:creators[1][3],verified:true},description:"Şehirde bütün gün benimle olan sneaker. Hem rahat hem de çok kolay kombinleniyor.",hashtags:["sneaker","erkekstil","kesfet"],likes:8400,comments:196,shares:210,badge:"CANLI",audio:"Orijinal ses - @mertstil",product:products[1]},
 {id:3,videoUrl:"https://lorem.space/sample-video/sample-10s-vertical-1080x1920.mp4",posterUrl:photo("photo-1596462502278-27bfdc403348"),influencer:{username:creators[2][0],name:creators[2][1],avatar:photo(creators[2][2],180),followers:creators[2][3],verified:true},description:"Cilt bakım rutinimde vazgeçemediğim küçük favorilerim. Günlük bakım için pratik bir set.",hashtags:["bakim","kozmetik","beauty"],likes:6100,comments:142,shares:184,badge:"YENİ",audio:"Orijinal ses - @aysebeauty",product:products[2]},
 {id:4,videoUrl:"https://lorem.space/sample-video/sample-10s-vertical-1080x1920.mp4",posterUrl:photo("photo-1616486338812-3dadae4b4ace"),influencer:{username:creators[3][0],name:creators[3][1],avatar:photo(creators[3][2],180),followers:creators[3][3],verified:true},description:"Evin havasını değiştiren sade dokunuşlar. Minimal sevenlere küçük bir öneri.",hashtags:["evim","dekorasyon","minimal"],likes:4900,comments:98,shares:122,badge:"YENİ",audio:"Orijinal ses - @denizhome",product:products[3]},
 {id:5,videoUrl:"https://lorem.space/sample-video/sample-10s-vertical-1080x1920.mp4",posterUrl:photo("photo-1548036328-c9fa89d128fa"),influencer:{username:creators[4][0],name:creators[4][1],avatar:photo(creators[4][2],180),followers:creators[4][3],verified:true},description:"Çantamda neler var? Her gün kullandığım, her şeye uyum sağlayan parçam.",hashtags:["cantamda","aksesuar","gunlukstil"],likes:9200,comments:321,shares:291,badge:"CANLI",audio:"Orijinal ses - @selinlife",product:products[4]},
 {id:6,videoUrl:"https://lorem.space/sample-video/sample-10s-vertical-1080x1920.mp4",posterUrl:photo("photo-1517836357463-d25dfeac3438"),influencer:{username:creators[5][0],name:creators[5][1],avatar:photo(creators[5][2],180),followers:creators[5][3],verified:true},description:"Antrenman çantamın olmazsa olmazları ve günün motivasyonu!",hashtags:["fitness","spor","motivasyon"],likes:3700,comments:76,shares:90,badge:"YENİ",audio:"Orijinal ses - @kaanfit",product:products[5]},
 {id:7,videoUrl:"https://lorem.space/sample-video/sample-10s-vertical-1080x1920.mp4",posterUrl:photo("photo-1483985988355-763728e1935b"),influencer:{username:creators[6][0],name:creators[6][1],avatar:photo(creators[6][2],180),followers:creators[6][3],verified:true},description:"Haftanın en sevdiğim görünümü. Renkleri ve kalıbı tam istediğim gibi.",hashtags:["moda","kombin","yenisezon"],likes:7500,comments:203,shares:160,badge:"YENİ",audio:"Orijinal ses - @melisstyle",product:products[7]},
 {id:8,videoUrl:"https://lorem.space/sample-video/sample-10s-vertical-1080x1920.mp4",posterUrl:photo("photo-1505740420928-5e560c06d30e"),influencer:{username:creators[7][0],name:creators[7][1],avatar:photo(creators[7][2],180),followers:creators[7][3],verified:true},description:"Masaüstü düzenimi tamamlayan favori teknoloji ürünüm.",hashtags:["teknoloji","setup","masaustu"],likes:5300,comments:117,shares:143,badge:"YENİ",audio:"Orijinal ses - @berkaytech",product:products[5]},
 {id:9,videoUrl:"https://lorem.space/sample-video/sample-10s-vertical-1080x1920.mp4",posterUrl:photo("photo-1529139574466-a303027c1d8b"),influencer:{username:creators[8][0],name:creators[8][1],avatar:photo(creators[8][2],180),followers:creators[8][3],verified:true},description:"Aksesuarlarla sade bir kombini nasıl tamamladığımı anlatıyorum.",hashtags:["aksesuar","stil"],likes:3200,comments:88,shares:72,badge:null,audio:"Orijinal ses - @eceaksesuar",product:products[9]},
 {id:10,videoUrl:"https://lorem.space/sample-video/sample-10s-vertical-1080x1920.mp4",posterUrl:photo("photo-1616486338812-3dadae4b4ace"),influencer:{username:creators[9][0],name:creators[9][1],avatar:photo(creators[9][2],180),followers:creators[9][3],verified:true},description:"Evde sıcak ve düzenli bir atmosfer için seçtiğim detaylar.",hashtags:["ev","yasam","dekorasyon"],likes:2800,comments:64,shares:48,badge:"YENİ",audio:"Orijinal ses - @baranhome",product:products[3]}
];
export const discoverCreators=creators.slice(0,4).map(c=>({username:c[0],name:c[1],avatar:photo(c[2],120),followers:c[3]}));
export const mockComments=[
 {id:1,user:"zeynep.k",avatar:photo("photo-1544005313-94ddf0286df2",100),text:"Kalıbı çok güzel duruyor, kendi bedenimizi mi almalıyız?",time:"2 sa. önce",likes:248,seller:false},
 {id:2,user:"elifmoda",avatar:photo("photo-1534528741775-53994a69daeb",100),text:"Tam bedeninizi tercih edebilirsiniz. Ben üzerimde M beden kullandım.",time:"2 sa. önce",likes:196,seller:true},
 {id:3,user:"melike",avatar:photo("photo-1524504388940-b1c1722653e1",100),text:"Rengi de çok güzelmiş ✨",time:"3 sa. önce",likes:82,seller:false},
 {id:4,user:"burak.oz",avatar:photo("photo-1500648767791-00dcc994a43e",100),text:"Erkek için de benzer model gelir mi?",time:"4 sa. önce",likes:64,seller:false},
 {id:5,user:"dilara",avatar:photo("photo-1531123897727-8f129e1688ce",100),text:"Favorilerime ekledim, teşekkürler!",time:"5 sa. önce",likes:51,seller:false},
 ...Array.from({length:7},(_,i)=>({id:i+6,user:["aylin","sude","kaan","irem","mert","eda","naz"][i],avatar:photo(["photo-1517841905240-472988babdf9","photo-1524250502761-1ac6f2e30d43","photo-1507003211169-0a1dd7228f2d"][i%3],100),text:["Bu fiyata kaçırılmaz.","Ürün detayını bekliyorum.","Çok iyi kombin olmuş!"][i%3],time:"1 gün önce",likes:19+i,seller:false}))
];
