import type {Seller,Video,Urun} from "./sellerTypes";
import {VIDEO_LIMITS as L} from "./videoLimits";
export async function readVideoMeta(file:File):Promise<{sure:number;genislik:number;yukseklik:number;mime:string}>{
 if(!file||file.size===0)throw new Error("READ");
 if(file.size>L.MAX_BYTES)throw new Error("SIZE");
 // iOS Photos may expose a valid HEVC/MOV asset with an empty or generic MIME type.
 // Let the browser's media decoder identify the actual container/codec instead of trusting the filename.
 const url=URL.createObjectURL(file);
 try{
  return await new Promise((resolve,reject)=>{
   const v=document.createElement("video");
   let settled=false,metadataReady=false;
   const cleanup=()=>{window.clearTimeout(timer);v.onloadedmetadata=null;v.onloadeddata=null;v.oncanplay=null;v.onerror=null;v.removeAttribute("src");v.load();};
   const finish=(err?:Error)=>{
    if(settled)return;
    const duration=Number(v.duration),width=v.videoWidth,height=v.videoHeight;
    if(!err&&(!Number.isFinite(duration)||duration<=0||!width||!height)){
     // Safari sometimes dispatches loadedmetadata before dimensions/duration are available.
     if(metadataReady)return;
     metadataReady=true;
     try{if(v.seekable.length&&Number.isFinite(v.seekable.end(0)))v.currentTime=Math.max(0,v.seekable.end(0)-0.05);else v.currentTime=0.1}catch{}
     return;
    }
    settled=true;cleanup();
    if(err){reject(err);return}
    if(!Number.isFinite(duration)||duration<=0||!width||!height){reject(new Error("READ"));return}
    if(duration<L.MIN_SECONDS||duration>L.MAX_SECONDS){reject(new Error("DURATION"));return}
    if(height/width<1.25){reject(new Error("LANDSCAPE"));return}
    const mime=file.type.toLowerCase()||(/\.mov$/i.test(file.name)?"video/quicktime":"video/mp4");
    resolve({sure:duration,genislik:width,yukseklik:height,mime});
   };
   const timer=window.setTimeout(()=>finish(new Error("READ")),90000);
   v.preload="auto";v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");
   v.onloadedmetadata=()=>finish();
   v.onloadeddata=()=>finish();
   v.oncanplay=()=>finish();
   v.onerror=()=>finish(new Error("CODEC"));
   v.src=url;
   try{v.load()}catch{finish(new Error("READ"))}
  });
 }finally{URL.revokeObjectURL(url)}
}
export function getVideoCompleteness(v:Video,products:Urun[]){const eksikler:{alan:string;mesaj:string}[]=[];if(v.yukleme.durum!=="tamam")eksikler.push({alan:"video",mesaj:"Video yüklenmeli"});if(!v.kapak)eksikler.push({alan:"kapak",mesaj:"Kapak seçilmeli"});if(!v.urunIdleri.length)eksikler.push({alan:"urun",mesaj:"En az 1 ürün bağla"});else if(!v.urunIdleri.some(id=>products.some(p=>p.id===id&&p.durum==="yayinda")))eksikler.push({alan:"urun",mesaj:"Bağlı ürün yayında olmalı"});return {tamam:eksikler.length===0,eksikler}}
export function getVideoWarning(v:Video,products:Urun[]){if(v.yukleme.durum==="hata")return "Yükleme hatası";if(!v.urunIdleri.length)return "Ürün bağlı değil";const p=products.find(x=>x.id===v.urunIdleri[0]);if(!p||p.durum!=="yayinda")return "Bağlı ürün yayında değil";if(p.stok.tip==="tek"?p.stok.adet===0:Object.values(p.stok.hucreler).every(n=>n===0))return "Bağlı ürün tükendi";return null}
export function canPublishVideo(v:Video,s:Seller,products:Urun[]){return s.durum==="onaylandi"&&!s.tatil.aktif&&getVideoCompleteness(v,products).tamam}
export function getHashtags(text:string){return [...new Set((text.match(/#[\p{L}\p{N}_]+/gu)||[]).map(x=>x.slice(1)))].slice(0,5)}
export function formatDuration(seconds:number){const n=Math.max(0,Math.floor(seconds||0));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")}
