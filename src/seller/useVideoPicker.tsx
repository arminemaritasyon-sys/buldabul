"use client";
import {useCallback,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {useSellerAuth} from "./SellerAuthContext";
import {sellerHref} from "./sellerUrl";
import {readVideoMeta} from "./videoUtils";

export function useVideoPicker(){
 const inputRef=useRef<HTMLInputElement>(null);
 const {createVideoDraft,getStorageInfo}=useSellerAuth();
 const router=useRouter();
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const open=useCallback(()=>inputRef.current?.click(),[]);
 const processFile=useCallback(async(file?:File)=>{
  if(!file||busy)return;
  setBusy(true);setMessage("");
  try{
   const meta=await readVideoMeta(file);
   const storage=await getStorageInfo();
   if(storage.quota>0&&storage.quota-storage.usage<file.size*2&&!window.confirm("Depolama yetersiz olabilir. Yine de devam etmek istiyor musun?"))return;
   const draft=await createVideoDraft(file,meta);
   router.push(sellerHref("/videolar/"+draft.id));
  }catch(err){
   const code=(err as Error).message;
   setMessage(code==="TYPE"?"Yalnızca MP4 veya MOV video seçebilirsin":code==="SIZE"?"Video en fazla 150 MB olabilir":code==="STORAGE_FULL"?"Cihaz depolaması dolu. Yer açıp tekrar dene":code==="LIMIT"?"En fazla 30 video ekleyebilirsin":code==="DURATION"?"Video 5-90 saniye arasında olmalı":code==="LANDSCAPE"?"Keşfet için dikey (9:16) video yüklemelisin":code==="CODEC"?"Bu video codec'i tarayıcıda açılamadı. iPhone'da Kamera > Biçimler > En Uyumlu seçeneğiyle MP4/MOV olarak dışa aktar":"Video bilgileri okunamadı. Dosyayı Fotoğraflar'dan yeniden seç veya MP4 olarak dışa aktar");
  }finally{setBusy(false)}
 },[busy,createVideoDraft,getStorageInfo,router]);
 const onChange=useCallback((e:React.ChangeEvent<HTMLInputElement>)=>{const file=e.target.files?.[0];e.target.value="";void processFile(file)},[processFile]);
 const Input=()=> <input ref={inputRef} type="file" accept="video/mp4,video/quicktime,video/*" className="hidden" onChange={onChange} aria-label="Video seç"/>;
 return {inputRef,open,onChange,processFile,busy,message,Input};
}
