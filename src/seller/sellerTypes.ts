// Backend gelince sadece mockSellerApi.ts yerine gerçek adaptör yazılır; şifre asla istemcide saklanmaz, doğrulama sunucuda yapılır.
export type SellerStatus="taslak"|"incelemede"|"onaylandi"|"reddedildi"|"askida";
export type FollowerRange="<10B"|"10B-50B"|"50B-100B"|"100B-500B"|"500B-1Mn"|"1Mn+";
export type Seller={
 id:string;ad:string;soyad:string;email:string;telefon:string;kullaniciadi:string;magazaAdi:string;avatar:string|null;kapak:string|null;bio:string;etiketler:string[];sosyal:{instagram?:string;tiktok?:string;youtube?:string};takipciAraligi:FollowerRange;
 ticari:{tur:"sahis"|"sirket";unvan:string;vergiDairesi:string;vergiNo:string;mersis?:string;il:string;ilce:string;acikAdres:string;kep?:string;eposta:string};
 kargo:{kargoyaVermeSuresi:"1 iş günü"|"1-2 iş günü"|"2-3 iş günü"|"3-5 iş günü";iade:"14 gün içinde kolay iade"};
 tatil:{aktif:boolean;bitis?:string};durum:SellerStatus;redNedeni?:string;askiNedeni?:string;onboardingAdim:1|2|3|4;
 onaylariKabul:{saticiSozlesmesi:boolean;aydinlatma:boolean;ticariIleti:boolean;tarih?:string};createdAt:string;updatedAt:string;
};
export type SellerCounts={yayindaVideo:number;yayindaUrun:number;taslak:number;incelemede:number;urunToplam:number;videoToplam:number;urunBagliVideo:number};
export type SellerSession={saticiId:string;expiresAt:number};
export type SellerErrorCode="INVALID_CREDENTIALS"|"EMAIL_EXISTS"|"PHONE_EXISTS"|"USERNAME_TAKEN"|"OTP_INVALID"|"TOO_MANY_ATTEMPTS"|"WRONG_PASSWORD"|"SAME_PASSWORD"|"NETWORK"|"NOT_APPROVED"|"READ_ONLY"|"INCOMPLETE"|"NOT_FOUND"|"STORAGE_FULL"|"LIMIT"|"PRODUCT_NOT_PUBLISHED";
export type SellerResult<T>={ok:true;data:T}|{ok:false;code:SellerErrorCode};
export type RegisterAccountData={ad:string;soyad:string;email:string;telefon:string;password:string;onaylariKabul:{saticiSozlesmesi:boolean;aydinlatma:boolean;ticariIleti:boolean}};
export type UsernameState="musait"|"alinmis"|"gecersiz"|"rezerve";
export type SellerDraft={store?:Partial<Seller>;business?:Partial<Seller["ticari"]>;shipping?:Partial<Seller["kargo"]>};

export type ProductStatus="taslak"|"yayinda"|"gizli";
export type ProductCategory={yol:{ad:string;slug:string}[]};
export type ProductColor={id:string;ad:string;hex:string};
export type ProductStock={tip:"tek";adet:number}|{tip:"matris";hucreler:Record<string,number>};
export type Urun={id:string;saticiId:string;durum:ProductStatus;ad:string;marka:string;urunKodu?:string;kategori:ProductCategory;aciklama:string;ozellikler:{anahtar:string;deger:string}[];gorseller:{id:string;w:number;h:number;renkId?:string}[];renkler:ProductColor[];bedenler:string[];stok:ProductStock;fiyat:number;eskiFiyat:number|null;kdv:1|10|20;createdAt:string;updatedAt:string;yayinTarihi?:string;silindiAt?:string};
export type ProductFile={id:string;saticiId:string;blob:Blob;tur:"gorsel"|"video"|"kapak"};
export type VideoStatus="taslak"|"yayinda"|"gizli";
export type VideoUpload={durum:"bekliyor"|"yukleniyor"|"isleniyor"|"tamam"|"hata";yuzde:number;dosyaId:string;boyut:number;sure:number;genislik:number;yukseklik:number;mime:string;hataMesaji?:string};
export type VideoCover={tip:"kare"|"foto";dosyaId:string;kareSn?:number};
export type Video={id:string;saticiId:string;durum:VideoStatus;yukleme:VideoUpload;kapak:VideoCover|null;aciklama:string;hashtagler:string[];urunIdleri:string[];isbirligi:boolean;sabit:boolean;createdAt:string;updatedAt:string;yayinTarihi?:string;silindiAt?:string;hakBeyaniTarihi?:string};
