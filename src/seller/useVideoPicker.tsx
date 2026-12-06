"use client";
import {useCallback,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {useSellerAuth} from "./SellerAuthContext";
import {sellerHref} from "./sellerUrl";
import {readVideoMeta} from "./videoUtils";

export function useVideoPicker(){
 const inputRef=useRef<HTMLInputElement>(null);
 const {createVideoDraft}=useSellerAuth();
 const router=useRouter();
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const open=useCallback(()=>inputRef.current?.click(),[]);
 const processFile=useCallback(async(file?:File)=>{
  if(!file||busy)return;
  setBusy(true);setMessage("");
  try{
   const meta=await readVideoMeta(file);
   const draft=await createVideoDraft(file,meta);
   router.push(sellerHref("/videolar/"+draft.id));
  }catch(err){
   const code=(err as Error).message;
   setMessage(code==="LIMIT"?"En fazla 30 video ekleyebilirsin":code==="STORAGE_FULL"?"Cihazda yeterli alan yok.":"Video yüklenemedi. Bağlantını kontrol edip tekrar dene");
  }finally{setBusy(false)}
 },[busy,createVideoDraft,router]);
 const onChange=useCallback((e:React.ChangeEvent<HTMLInputElement>)=>{const file=e.target.files?.[0];e.target.value="";void processFile(file)},[processFile]);
 const Input=()=> <input ref={inputRef} type="file" accept="video/mp4,video/quicktime,video/*" className="hidden" onChange={onChange} aria-label="Video seç"/>;
 return {inputRef,open,onChange,processFile,busy,message,Input};
}
