import type {Seller,Video,Urun} from "./sellerTypes";
export async function readVideoMeta(file:File):Promise<{sure:number;genislik:number;yukseklik:number;mime:string}>{
 if(!file||file.size===0)throw new Error("READ");
 // Dosyanın türü, codec'i, süresi veya yönü yüzünden yüklemeyi engelleme.
 // iOS Fotoğraflar varlıkları Safari'de metadata vermeyebilir; metadata yalnızca önizleme için yardımcı bilgidir.
 const fallback={sure:0,genislik:0,yukseklik:0,mime:file.type||"application/octet-stream"};
 const url=URL.createObjectURL(file);
 return await new Promise(resolve=>{
  const v=document.createElement("video");
  let settled=false;
  const timer=window.setTimeout(()=>finish(),8000);
  const finish=()=>{
   if(settled)return;
   settled=true;window.clearTimeout(timer);
   const sure=Number.isFinite(v.duration)&&v.duration>0?v.duration:0;
   const genislik=v.videoWidth||0,yukseklik=v.videoHeight||0;
   const mime=file.type||(/\\.mov$/i.test(file.name)?"video/quicktime":/\\.mp4$/i.test(file.name)?"video/mp4":"application/octet-stream");
   v.onloadedmetadata=null;v.onloadeddata=null;v.oncanplay=null;v.onerror=null;
   v.removeAttribute("src");try{v.load()}catch{}
   URL.revokeObjectURL(url);
   resolve({sure,genislik,yukseklik,mime});
  };
  v.preload="metadata";v.muted=true;v.playsInline=true;
  v.onloadedmetadata=finish;v.onloadeddata=finish;v.oncanplay=finish;v.onerror=finish;
  v.src=url;try{v.load()}catch{finish()}
 });
}
export function getVideoCompleteness(v:Video,products:Urun[]){const eksikler:{alan:string;mesaj:string}[]=[];if(v.yukleme.durum!=="tamam")eksikler.push({alan:"video",mesaj:"Video yüklenmeli"});if(!v.kapak)eksikler.push({alan:"kapak",mesaj:"Kapak seçilmeli"});if(!v.urunIdleri.length)eksikler.push({alan:"urun",mesaj:"En az 1 ürün bağla"});else if(!v.urunIdleri.some(id=>products.some(p=>p.id===id&&p.durum==="yayinda")))eksikler.push({alan:"urun",mesaj:"Bağlı ürün yayında olmalı"});return {tamam:eksikler.length===0,eksikler}}
export function getVideoWarning(v:Video,products:Urun[]){if(v.yukleme.durum==="hata")return "Yükleme hatası";if(!v.urunIdleri.length)return "Ürün bağlı değil";const p=products.find(x=>x.id===v.urunIdleri[0]);if(!p||p.durum!=="yayinda")return "Bağlı ürün yayında değil";if(p.stok.tip==="tek"?p.stok.adet===0:Object.values(p.stok.hucreler).every(n=>n===0))return "Bağlı ürün tükendi";return null}
export function canPublishVideo(v:Video,s:Seller,products:Urun[]){return s.durum==="onaylandi"&&!s.tatil.aktif&&getVideoCompleteness(v,products).tamam}
export function getHashtags(text:string){return [...new Set((text.match(/#[\\p{L}\\p{N}_]+/gu)||[]).map(x=>x.slice(1)))].slice(0,5)}
export function formatDuration(seconds:number){const n=Math.max(0,Math.floor(seconds||0));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")}
