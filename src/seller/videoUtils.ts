import type {Seller,Video,Urun} from "./sellerTypes";
import {VIDEO_LIMITS as L} from "./videoLimits";
export async function readVideoMeta(file:File):Promise<{sure:number;genislik:number;yukseklik:number;mime:string}>{
 const ext=file.name.toLowerCase().split(".").pop()||"";
 const mime=file.type.toLowerCase();
 const isMp4=ext==="mp4"||mime==="video/mp4"||mime==="video/x-m4v";
 const isMov=ext==="mov"||mime==="video/quicktime";
 if(!isMp4&&!isMov)throw new Error("TYPE");
 if(file.size>L.MAX_BYTES)throw new Error("SIZE");
 const url=URL.createObjectURL(file);
 try{
  return await new Promise((resolve,reject)=>{
   const v=document.createElement("video");
   let settled=false;
   const finish=(err?:Error)=>{
    if(settled)return;settled=true;window.clearTimeout(timer);
    const sure=v.duration,genislik=v.videoWidth,yukseklik=v.videoHeight;
    v.onloadedmetadata=null;v.onloadeddata=null;v.onerror=null;v.removeAttribute("src");v.load();
    if(err){reject(err);return}
    if(!Number.isFinite(sure)||!genislik||!yukseklik){reject(new Error("READ"));return}
    if(sure<L.MIN_SECONDS||sure>L.MAX_SECONDS){reject(new Error("DURATION"));return}
    if(yukseklik/genislik<1.25){reject(new Error("LANDSCAPE"));return}
    resolve({sure,genislik,yukseklik,mime:isMov?"video/quicktime":"video/mp4"});
   };
   const timer=window.setTimeout(()=>finish(new Error("READ")),45000);
   v.preload="auto";v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");
   v.onloadedmetadata=()=>finish();
   v.onloadeddata=()=>{if(v.videoWidth&&v.videoHeight&&Number.isFinite(v.duration))finish()};
   v.onerror=()=>finish(new Error("CODEC"));
   v.src=url;v.load();
  });
 }finally{URL.revokeObjectURL(url)}
}
export function getVideoCompleteness(v:Video,products:Urun[]){const eksikler:{alan:string;mesaj:string}[]=[];if(v.yukleme.durum!=="tamam")eksikler.push({alan:"video",mesaj:"Video yüklenmeli"});if(!v.kapak)eksikler.push({alan:"kapak",mesaj:"Kapak seçilmeli"});if(!v.urunIdleri.length)eksikler.push({alan:"urun",mesaj:"En az 1 ürün bağla"});else if(!v.urunIdleri.some(id=>products.some(p=>p.id===id&&p.durum==="yayinda")))eksikler.push({alan:"urun",mesaj:"Bağlı ürün yayında olmalı"});return {tamam:eksikler.length===0,eksikler}}
export function getVideoWarning(v:Video,products:Urun[]){if(v.yukleme.durum==="hata")return "Yükleme hatası";if(!v.urunIdleri.length)return "Ürün bağlı değil";const p=products.find(x=>x.id===v.urunIdleri[0]);if(!p||p.durum!=="yayinda")return "Bağlı ürün yayında değil";if(p.stok.tip==="tek"?p.stok.adet===0:Object.values(p.stok.hucreler).every(n=>n===0))return "Bağlı ürün tükendi";return null}
export function canPublishVideo(v:Video,s:Seller,products:Urun[]){return s.durum==="onaylandi"&&!s.tatil.aktif&&getVideoCompleteness(v,products).tamam}
export function getHashtags(text:string){return [...new Set((text.match(/#[\p{L}\p{N}_]+/gu)||[]).map(x=>x.slice(1)))].slice(0,5)}
export function formatDuration(seconds:number){const n=Math.max(0,Math.floor(seconds||0));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")}
