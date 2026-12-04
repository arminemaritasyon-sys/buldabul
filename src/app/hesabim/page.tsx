"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { Check, ExternalLink, Grid3X3, Heart, LoaderCircle, LogOut, Package, Pencil, ShoppingBag, Upload, Video, X } from "lucide-react";

type Profile = { id:string; displayName:string; username:string; avatarUrl:string|null; bio:string|null; instagramUrl:string|null; tiktokUrl:string|null; role:string; isVerified:boolean; followers:number; following:number; videos:number; products:number };
type FormState = { displayName:string; username:string; bio:string; instagramUrl:string; tiktokUrl:string };
const EMPTY_FORM:FormState={displayName:"",username:"",bio:"",instagramUrl:"",tiktokUrl:""};

function imageToCompactData(file:File):Promise<string>{
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onerror=()=>reject(new Error("Fotoğraf okunamadı."));
    reader.onload=()=>{
      const image=new Image();
      image.onerror=()=>reject(new Error("Bu fotoğraf açılamadı."));
      image.onload=()=>{
        const canvas=document.createElement("canvas");
        const scale=Math.min(1,512/Math.max(image.width,image.height));
        canvas.width=Math.max(1,Math.round(image.width*scale));
        canvas.height=Math.max(1,Math.round(image.height*scale));
        const context=canvas.getContext("2d");
        if(!context){reject(new Error("Fotoğraf düzenlenemedi."));return;}
        context.drawImage(image,0,0,canvas.width,canvas.height);
        const data=canvas.toDataURL("image/jpeg",0.76);
        if(data.length>115000){reject(new Error("Fotoğraf çok büyük. Daha küçük bir fotoğraf seçin."));return;}
        resolve(data);
      };
      image.src=String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function AccountPage(){
  const router=useRouter();
  const fileRef=useRef<HTMLInputElement>(null);\n  const videoRef=useRef<HTMLInputElement>(null);
  const [p,setP]=useState<Profile|null>(null);
  const [videos,setVideos]=useState<any[]>([]);
  const [items,setItems]=useState<any[]>([]);
  const [email,setEmail]=useState("");
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [tab,setTab]=useState<"videos"|"products">("videos");
  const [editing,setEditing]=useState(false);
  const [saving,setSaving]=useState(false);
  const [avatarBusy,setAvatarBusy]=useState(false);\n  const [videoBusy,setVideoBusy]=useState(false);\n  const [videoProgress,setVideoProgress]=useState(0);\n  const [videoCaption,setVideoCaption]=useState("");
  const [form,setForm]=useState<FormState>(EMPTY_FORM);

  useEffect(()=>{let active=true;(async()=>{
    try{
      const r=await fetch("/api/me",{cache:"no-store"});
      if(r.status===401){router.replace("/giris?redirectTo=%2Fhesabim");return;}
      const d=await r.json();
      if(!r.ok)throw new Error(d.error||"Profil yüklenemedi.");
      if(active){
        setP(d.profile);setVideos(d.videos||[]);setItems(d.products||[]);setEmail(d.user?.email||"");
        setForm({displayName:d.profile.displayName||"",username:d.profile.username||"",bio:d.profile.bio||"",instagramUrl:d.profile.instagramUrl||"",tiktokUrl:d.profile.tiktokUrl||""});
      }
    }catch(e:any){if(active)setError(e.message||"Profil bilgileri yüklenemedi.");}
    finally{if(active)setLoading(false);}
  })();return()=>{active=false;};},[router]);

  async function patchProfile(payload:Partial<FormState>&{avatarUrl?:string|null}){
    const r=await fetch("/api/me",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const d=await r.json();
    if(!r.ok)throw new Error(d.error||"Profil kaydedilemedi.");
    setP(old=>old?{...old,...d.profile}:old);
    return d.profile as Profile;
  }

  async function save(e:React.FormEvent){
    e.preventDefault();setSaving(true);setError("");setNotice("");
    try{await patchProfile(form);setEditing(false);setNotice("Profil bilgilerin kaydedildi.");}
    catch(e:any){setError(e.message||"Profil kaydedilemedi.");}
    finally{setSaving(false);}
  }

  async function updateAvatar(file?:File){
    if(!file)return;
    if(!file.type.startsWith("image/")){setError("Lütfen bir fotoğraf seç.");return;}
    setAvatarBusy(true);setError("");setNotice("");
    try{
      const avatarUrl=await imageToCompactData(file);
      await patchProfile({avatarUrl});
      setNotice("Profil fotoğrafın güncellendi.");
    }catch(e:any){setError(e.message||"Fotoğraf güncellenemedi.");}
    finally{setAvatarBusy(false);if(fileRef.current)fileRef.current.value="";}
  }

  async function importInstagramPhoto(){
    if(!form.instagramUrl.trim()){setError("Önce Instagram bağlantını yaz.");return;}
    setAvatarBusy(true);setError("");setNotice("");
    try{
      await patchProfile({instagramUrl:form.instagramUrl.trim()});
      const r=await fetch("/api/me/avatar-instagram",{method:"POST"});
      const d=await r.json();
      if(!r.ok)throw new Error(d.error||"Instagram profil fotoğrafı alınamadı.");
      const response=await fetch(d.imageDataUrl);
      if(!response.ok)throw new Error("Instagram fotoğrafına şu anda erişilemiyor. Telefonundan fotoğraf yükleyebilirsin.");
      const blob=await response.blob();
      const file=new File([blob],"instagram-profile.jpg",{type:blob.type||"image/jpeg"});
      const avatarUrl=await imageToCompactData(file);
      await patchProfile({avatarUrl});
      setNotice("Instagram profil fotoğrafın kullanıldı.");
    }catch(e:any){setError(e.message||"Instagram fotoğrafı alınamadı. Fotoğrafını telefonundan yükleyebilirsin.");}
    finally{setAvatarBusy(false);}
  }

  async function uploadVideo(file?:File){
    if(!file)return;
    if(!["video/mp4","video/webm","video/quicktime"].includes(file.type)){setError("MP4, MOV veya WEBM formatında video seç.");return;}
    if(file.size>200*1024*1024){setError("Video en fazla 200 MB olabilir.");return;}
    setVideoBusy(true);setVideoProgress(0);setError("");setNotice("");
    try{
      const presign=await fetch("/api/media/upload-url",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"video",contentType:file.type,size:file.size})});
      const signed=await presign.json();if(!presign.ok)throw new Error(signed.error||"Video yükleme başlatılamadı.");
      await new Promise<void>((resolve,reject)=>{
        const xhr=new XMLHttpRequest();xhr.open("PUT",signed.uploadUrl);xhr.setRequestHeader("Content-Type",file.type);
        xhr.upload.onprogress=e=>{if(e.lengthComputable)setVideoProgress(Math.round(e.loaded/e.total*100));};
        xhr.onload=()=>xhr.status>=200&&xhr.status<300?resolve():reject(new Error("Video depoya yüklenemedi. Tekrar dene."));
        xhr.onerror=()=>reject(new Error("Bağlantı kesildi. Video yüklenemedi."));xhr.send(file);
      });
      const published=await fetch("/api/me/videos",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({key:signed.key,caption:videoCaption})});
      const result=await published.json();if(!published.ok)throw new Error(result.error||"Video yayınlanamadı.");
      setVideos(old=>[result.video,...old]);setP(old=>old?{...old,videos:old.videos+1}:old);setVideoCaption("");setNotice("Videon keşfette yayınlandı.");
    }catch(e:any){setError(e.message||"Video yüklenemedi.");}
    finally{setVideoBusy(false);setVideoProgress(0);if(videoRef.current)videoRef.current.value="";}
  }

  async function logout(){await authClient.signOut();router.replace("/");router.refresh();}
  if(loading)return <main data-immersive-account className="mx-auto max-w-[760px] px-3 py-6"><div className="skeleton h-32 rounded-2xl"/><div className="mt-5 flex gap-4"><div className="skeleton h-24 w-24 rounded-full"/><div className="flex-1 space-y-3 pt-3"><div className="skeleton h-5 w-40"/><div className="skeleton h-4 w-28"/></div></div><div className="mt-7 grid grid-cols-3 gap-3">{[1,2,3].map(i=><div key={i} className="skeleton h-16 rounded-xl"/> )}</div><div className="mt-7 grid grid-cols-3 gap-2">{[1,2,3,4,5,6].map(i=><div key={i} className="skeleton aspect-square rounded-lg"/> )}</div></main>;
  if(error&&!p)return <main data-immersive-account className="mx-auto max-w-[600px] px-4 py-16 text-center"><p role="alert" className="rounded-xl bg-[#FFF4F2] p-4 text-sm text-[#A33D32]">{error}</p><button onClick={()=>location.reload()} className="mt-4 rounded-lg bg-[#F27A1A] px-5 py-3 text-sm font-bold text-white">Tekrar dene</button></main>;
  if(!p)return null;
  const initials=(p.displayName||"B").trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase();

  return <main data-immersive-account className="mx-auto min-h-[70vh] max-w-[760px] pb-8 sm:px-4 sm:pt-5">
    <div className="relative h-28 overflow-hidden bg-[#F4E9DF] sm:rounded-2xl"><div className="absolute -right-8 -top-16 h-52 w-52 rounded-full border-[28px] border-white/50"/><span className="absolute bottom-3 left-4 text-[10px] font-bold tracking-[.18em] text-[#9A6845]">BULDABUL</span></div>
    <section className="px-4">
      <div className="-mt-10 flex items-end justify-between gap-3">
        <div className="relative">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#F27A1A] text-2xl font-extrabold text-white shadow-sm">{p.avatarUrl?<img src={p.avatarUrl} alt="Profil fotoğrafı" className="h-full w-full object-cover"/>:initials}</div>
          <button type="button" disabled={avatarBusy} onClick={()=>fileRef.current?.click()} aria-label="Profil fotoğrafını değiştir" className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#242424] text-white disabled:opacity-60">{avatarBusy?<LoaderCircle size={15} className="animate-spin"/>:<Pencil size={14}/>}</button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e=>updateAvatar(e.target.files?.[0])}/>
        </div>
        <div className="mb-1 flex gap-2">
          <button onClick={()=>{setEditing(!editing);setError("");}} className="rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-xs font-bold text-[#333]"><Pencil size={14} className="mr-1 inline"/> Profili düzenle</button>
          <button onClick={logout} aria-label="Çıkış yap" className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#555]"><LogOut size={17}/></button>
        </div>
      </div>
      <div className="mt-3">
        <div className="flex items-center gap-1.5"><h1 className="max-w-full break-words text-xl font-extrabold tracking-[-.4px] text-[#252525]">{p.displayName}</h1>{p.isVerified&&<span title="Onaylı hesap" className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#2389E8] text-white"><Check size={11}/></span>}</div>
        <p className="mt-0.5 text-xs text-[#777]">@{p.username}</p>
        {p.bio&&<p className="mt-3 max-w-lg whitespace-pre-wrap break-words text-sm leading-5 text-[#444]">{p.bio}</p>}
      </div>
      <div className="mt-5 grid max-w-[390px] grid-cols-3 gap-2 text-center"><div><b className="block text-lg font-extrabold">{p.videos}</b><span className="text-xs text-[#777]">Gönderi</span></div><div><b className="block text-lg font-extrabold">{p.followers}</b><span className="text-xs text-[#777]">Takipçi</span></div><div><b className="block text-lg font-extrabold">{p.following}</b><span className="text-xs text-[#777]">Takip</span></div></div>
      <div className="mt-5 flex flex-wrap gap-2">{p.instagramUrl&&<a href={p.instagramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold">Instagram <ExternalLink size={12}/></a>}{p.tiktokUrl&&<a href={p.tiktokUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold">TikTok <ExternalLink size={12}/></a>}</div>
      {notice&&<p role="status" className="mt-3 rounded-lg bg-[#EDF8F1] px-3 py-2 text-xs text-[#247448]">{notice}</p>}
      {error&&<p role="alert" className="mt-3 rounded-lg bg-[#FFF4F2] px-3 py-2 text-xs text-[#A33D32]">{error}</p>}
      {editing&&<form onSubmit={save} className="mt-5 space-y-3 rounded-xl border border-[#EAEAEA] bg-white p-4">
        <div className="flex items-center justify-between"><h2 className="font-bold">Profil bilgileri</h2><button type="button" aria-label="Düzenlemeyi kapat" onClick={()=>setEditing(false)} className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F5F5]"><X size={16}/></button></div>
        {([["displayName","Ad soyad"],["username","Kullanıcı adı"],["bio","Biyografi"],["instagramUrl","Instagram bağlantısı"],["tiktokUrl","TikTok bağlantısı"]] as const).map(([k,label])=><label key={k} className="block text-xs font-semibold text-[#555]">{label}{k==="bio"?<textarea value={form[k]} onChange={e=>setForm(x=>({...x,[k]:e.target.value}))} maxLength={160} rows={3} className="mt-1.5 w-full resize-y rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-base font-normal outline-none focus:border-[#F27A1A]"/>:<input value={form[k]} onChange={e=>setForm(x=>({...x,[k]:e.target.value}))} autoCapitalize="none" autoCorrect="off" className="mt-1.5 h-12 w-full min-w-0 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-3 text-base font-normal outline-none focus:border-[#F27A1A]"/>}</label>)}
        <button type="button" disabled={avatarBusy||!form.instagramUrl.trim()} onClick={importInstagramPhoto} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E6E6E6] px-3 py-2.5 text-xs font-bold text-[#333] disabled:opacity-50">{avatarBusy?<LoaderCircle size={15} className="animate-spin"/>:<Upload size={15}/>} Instagram profil fotoğrafını kullan</button>
        <p className="text-[11px] leading-4 text-[#888]">Instagram hesabı herkese açık olmalı. Instagram fotoğrafı paylaşmazsa telefonundan profil fotoğrafı yükleyebilirsin.</p>
        <div className="flex gap-2"><button disabled={saving} className="flex min-h-11 flex-1 items-center justify-center rounded-lg bg-[#F27A1A] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60">{saving?<LoaderCircle size={15} className="animate-spin"/>:"Değişiklikleri kaydet"}</button><button type="button" onClick={()=>setEditing(false)} className="rounded-lg bg-[#F3F3F3] px-4 py-2.5 text-xs font-bold">Vazgeç</button></div>
      </form>}
    </section>
    <div className="mt-7 grid grid-cols-3 border-y border-[#ECECEC] bg-white sm:rounded-xl sm:border"><Link href="/siparislerim" className="flex min-w-0 items-center justify-center gap-2 py-4 text-xs font-semibold"><Package size={17}/> Siparişlerim</Link><Link href="/favoriler" className="flex min-w-0 items-center justify-center gap-2 border-x py-4 text-xs font-semibold"><Heart size={17}/> Favorilerim</Link><Link href="/satis-yap" className="flex min-w-0 items-center justify-center gap-2 py-4 text-xs font-semibold"><ShoppingBag size={17}/> Satış yap</Link></div>
    <div className="mt-6 flex items-center justify-between gap-3 px-3"><div><h2 className="text-sm font-extrabold">İçeriklerin</h2><p className="mt-0.5 text-[11px] text-[#888]">Videolarını paylaş, ürünlerini tanıt</p></div><button type="button" disabled={videoBusy} onClick={()=>videoRef.current?.click()} className="flex min-h-10 items-center gap-2 rounded-lg bg-[#F27A1A] px-3.5 text-xs font-bold text-white disabled:opacity-60"><Video size={15}/>{videoBusy?"Yükleniyor %"+videoProgress:"Video paylaş"}</button><input ref={videoRef} type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" onChange={e=>uploadVideo(e.target.files?.[0])}/></div>
    <div className="px-3 pt-2"><input value={videoCaption} onChange={e=>setVideoCaption(e.target.value)} maxLength={500} placeholder="Videona kısa bir açıklama ekle (isteğe bağlı)" className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs outline-none focus:border-[#F27A1A]"/>{videoBusy&&<div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EEE]"><div className="h-full rounded-full bg-[#F27A1A] transition-all" style={{width:videoProgress+"%"}}/></div>}</div>
    <div className="mt-6 flex border-b"><button onClick={()=>setTab("videos")} className={"flex flex-1 items-center justify-center gap-2 border-b-2 py-3 text-sm font-bold "+(tab==="videos"?"border-[#262626] text-[#262626]":"border-transparent text-[#999]")}><Grid3X3 size={17}/> Gönderiler</button><button onClick={()=>setTab("products")} className={"flex flex-1 items-center justify-center gap-2 border-b-2 py-3 text-sm font-bold "+(tab==="products"?"border-[#262626] text-[#262626]":"border-transparent text-[#999]")}><ShoppingBag size={17}/> Ürünler <span className="text-xs font-normal">({p.products})</span></button></div>
    {tab==="videos"?(videos.length?<div className="grid grid-cols-3 gap-1.5 px-1">{videos.map(v=><div key={v.id} className="relative aspect-square overflow-hidden bg-[#F1F1F1]"><video src={v.videoUrl} poster={v.posterUrl||undefined} controls playsInline preload="metadata" className="h-full w-full object-cover"/><span className="absolute right-1 top-1 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-bold text-white">{Number(v.viewCount||0).toLocaleString("tr-TR")} görüntülenme</span></div>)}</div>:<div className="flex min-h-[180px] flex-col items-center justify-center px-5 text-center"><Video size={26} className="text-[#AAA]"/><h2 className="mt-3 text-sm font-bold">Henüz gönderi yok</h2><p className="mt-1 text-xs text-[#888]">Paylaştığın videolar burada görünecek.</p></div>):(items.length?<div className="grid grid-cols-2 gap-2 px-2 sm:grid-cols-3">{items.map(item=><Link key={item.id} href={"/urun/"+item.slug} className="overflow-hidden rounded-lg border border-[#EEEEEE] bg-white"><div className="aspect-square bg-[#F4F4F4]">{item.image&&<img src={item.image} alt={item.title} className="h-full w-full object-cover"/>}</div><div className="p-2"><p className="line-clamp-2 text-xs font-semibold text-[#333]">{item.title}</p><p className="mt-1 text-sm font-extrabold text-[#292929]">₺{Number(item.price).toLocaleString("tr-TR")}</p></div></Link>)}</div>:<div className="flex min-h-[180px] flex-col items-center justify-center px-5 text-center"><ShoppingBag size={26} className="text-[#AAA]"/><h2 className="mt-3 text-sm font-bold">Henüz ürün yok</h2><p className="mt-1 text-xs text-[#888]">Mağazana eklediğin ürünler burada listelenecek.</p></div>)}
    <p className="px-4 py-5 text-[11px] text-[#999]">{email}</p>
  </main>;
}
