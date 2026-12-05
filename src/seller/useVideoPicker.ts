"use client";
import {useCallback,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {useSellerAuth} from "./SellerAuthContext";
import {sellerHref} from "./sellerUrl";
import {readVideoMeta} from "./videoUtils";
export function useVideoPicker(){const inputRef=useRef<HTMLInputElement>(null);const {createVideoDraft}=useSellerAuth();const router=useRouter();const [busy,setBusy]=useState(false),[message,setMessage]=useState("");const open=useCallback(()=>{inputRef.current?.click()},[]);const onChange=useCallback(async(e:React.ChangeEvent<HTMLInputElement>)=>{const file=e.target.files?.[0];e.target.value="";if(!file)return;setBusy(true);setMessage("");try{const meta=await readVideoMeta(file);const draft=await createVideoDraft(file,meta);router.push(sellerHref("/videolar/"+draft.id))}catch(err){const code=(err as Error).message;setMessage(code==="TYPE"?"Video MP4 veya MOV olmalı":code==="SIZE"?"Video en fazla 150 MB olabilir":code==="DURATION"?"Video 5-90 sn arasında olmalı":code==="LANDSCAPE"?"Keşfet dikey video içindir. Telefonunu dikey tutarak çek":"Video okunamadı. MP4 veya MOV yükle")}finally{setBusy(false)}},[createVideoDraft,router]);return {inputRef,open,onChange,busy,message,Input:()=> <input ref={inputRef} type="file" accept="video/mp4,video/quicktime,video/*" className="hidden" onChange={onChange} aria-label="Video seç"/>}}
