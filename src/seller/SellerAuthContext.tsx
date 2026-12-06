"use client";
import {createContext,useCallback,useContext,useEffect,useMemo,useState} from "react";
import type {Seller,SellerStatus,RegisterAccountData,SellerDraft,Urun,ProductStatus,Video,VideoStatus} from "./sellerTypes";
import {getSellerApi} from "./sellerApi";
type State="loading"|"authenticated"|"guest";
type Ctx={status:State;seller:Seller|null;storageWarning:boolean;refresh:()=>Promise<void>;login:(i:string,p:string)=>Promise<Seller>;logout:()=>Promise<void>;registerAccount:(d:RegisterAccountData)=>Promise<void>;verifyOtp:(c:string)=>Promise<Seller>;resendOtp:()=>Promise<void>;checkUsername:(u:string)=>ReturnType<ReturnType<typeof getSellerApi>["checkUsername"]>;saveStoreProfile:(p:Partial<Seller>)=>Promise<Seller>;saveBusinessInfo:(p:Partial<Seller["ticari"]>)=>Promise<Seller>;saveShippingSettings:(p:Partial<Seller["kargo"]>)=>Promise<Seller>;setVacation:(v:{aktif:boolean;bitis?:string})=>Promise<Seller>;submitApplication:()=>Promise<Seller>;changePassword:(a:string,b:string)=>Promise<void>;requestContactChange:(v:{type:"email"|"phone";value:string})=>Promise<void>;confirmContactChange:(c:string)=>Promise<Seller>;forgotPassword:(i:string,s:"request"|"verify"|"reset",d?:{code?:string;password?:string})=>Promise<void>;getCounts:()=>ReturnType<ReturnType<typeof getSellerApi>["getCounts"]>;listProducts:()=>Promise<Urun[]>;getProduct:(id:string)=>Promise<Urun|null>;saveProduct:(p:Urun)=>Promise<Urun>;putImage:(b:Blob,onProgress?:(percent:number)=>void)=>Promise<string>;getImage:(id:string)=>Promise<Blob|null>;getProductVideoUsage:(id:string)=>Promise<number>;deleteImage:(id:string)=>Promise<void>;duplicateProduct:(id:string)=>Promise<Urun>;setProductStatus:(id:string,s:ProductStatus)=>Promise<Urun>;deleteProduct:(id:string)=>Promise<void>;restoreProduct:(id:string)=>Promise<Urun>;getStorageInfo:()=>ReturnType<ReturnType<typeof getSellerApi>["getStorageInfo"]>;listVideos:()=>Promise<Video[]>;getVideo:(id:string)=>Promise<Video|null>;createVideoDraft:(f:File,m:{sure:number;genislik:number;yukseklik:number;mime:string})=>Promise<Video>;startUpload:(id:string,o?:{onProgress?:(n:number)=>void;signal?:AbortSignal})=>Promise<Video>;replaceVideoFile:(id:string,f:File,m:{sure:number;genislik:number;yukseklik:number;mime:string})=>Promise<Video>;saveVideo:(v:Video)=>Promise<Video>;putCover:(b:Blob)=>Promise<string>;setVideoStatus:(id:string,s:VideoStatus)=>Promise<Video>;setVideoPinned:(id:string,b:boolean)=>Promise<Video>;deleteVideo:(id:string)=>Promise<void>;restoreVideo:(id:string)=>Promise<Video>;getVideoBlobUrl:(id:string)=>Promise<string|null>;devResetVideos:()=>Promise<void>;devAddSampleProducts:()=>Promise<Urun[]>;devResetProducts:()=>Promise<void>;devSetStatus:(s:SellerStatus)=>Promise<Seller>;devReset:()=>Promise<void>;saveOnboardingDraft:(d:SellerDraft,s:2|3|4)=>Promise<Seller>;getMockAccounts:()=>ReturnType<ReturnType<typeof getSellerApi>["getMockAccounts"]>};
const C=createContext<Ctx|null>(null);
export function SellerAuthProvider({children}:{children:React.ReactNode}){
 const api=getSellerApi();const [status,setStatus]=useState<State>("loading"),[seller,setSeller]=useState<Seller|null>(null),[storageWarning,setStorageWarning]=useState(false);
 const refresh=useCallback(async()=>{const s=await api.getMe();setSeller(s);setStatus(s?"authenticated":"guest");setStorageWarning(api.getStorageWarning())},[api]);
 useEffect(()=>{let live=true;api.getMe().then(s=>{if(live){setSeller(s);setStatus(s?"authenticated":"guest");setStorageWarning(api.getStorageWarning());if(s){void api.listProducts().catch(()=>{});void api.listVideos().catch(()=>{})}}}).catch(()=>{if(live){setSeller(null);setStatus("guest")}});return()=>{live=false}},[api]);
 const value=useMemo<Ctx>(()=>({
 status,seller,storageWarning,refresh,
 login:async(i,p)=>{const s=await api.login(i,p);setSeller(s);setStatus("authenticated");setStorageWarning(api.getStorageWarning());return s},
 logout:async()=>{await api.logout();setSeller(null);setStatus("guest")},
 registerAccount:async(d)=>{await api.registerAccount(d);const s=await api.getMe();if(s){setSeller(s);setStatus("authenticated");setStorageWarning(api.getStorageWarning())}},
 verifyOtp:async(c)=>{const s=await api.verifyOtp(c);setSeller(s);setStatus("authenticated");return s},
 resendOtp:()=>api.resendOtp(),checkUsername:(u)=>api.checkUsername(u),
 saveStoreProfile:async(p)=>{const s=await api.saveStoreProfile(p);setSeller(s);return s},
 saveBusinessInfo:async(p)=>{const s=await api.saveBusinessInfo(p);setSeller(s);return s},
 saveShippingSettings:async(p)=>{const s=await api.saveShippingSettings(p);setSeller(s);return s},
 setVacation:async(v)=>{const s=await api.setVacation(v);setSeller(s);return s},
 submitApplication:async()=>{const s=await api.submitApplication();setSeller(s);return s},
 changePassword:(a,b)=>api.changePassword(a,b),requestContactChange:(v)=>api.requestContactChange(v),
 confirmContactChange:async(c)=>{const s=await api.confirmContactChange(c);setSeller(s);return s},
 forgotPassword:(i,s,d)=>api.forgotPassword(i,s,d),getCounts:()=>api.getCounts(),listProducts:()=>api.listProducts(),getProduct:(id)=>api.getProduct(id),saveProduct:(p)=>api.saveProduct(p),putImage:(b,p)=>api.putImage(b,p),getImage:(id)=>api.getImage(id),getProductVideoUsage:(id)=>api.getProductVideoUsage(id),deleteImage:(id)=>api.deleteImage(id),duplicateProduct:(id)=>api.duplicateProduct(id),setProductStatus:(id,s)=>api.setProductStatus(id,s),deleteProduct:(id)=>api.deleteProduct(id),restoreProduct:(id)=>api.restoreProduct(id),getStorageInfo:()=>api.getStorageInfo(),listVideos:()=>api.listVideos(),getVideo:(id)=>api.getVideo(id),createVideoDraft:(f,m)=>api.createVideoDraft(f,m),startUpload:(id,o)=>api.startUpload(id,o),replaceVideoFile:(id,f,m)=>api.replaceVideoFile(id,f,m),saveVideo:(v)=>api.saveVideo(v),putCover:(b)=>api.putCover(b),setVideoStatus:(id,s)=>api.setVideoStatus(id,s),setVideoPinned:(id,b)=>api.setVideoPinned(id,b),deleteVideo:(id)=>api.deleteVideo(id),restoreVideo:(id)=>api.restoreVideo(id),getVideoBlobUrl:(id)=>api.getVideoBlobUrl(id),devResetVideos:()=>api.devResetVideos(),devAddSampleProducts:()=>api.devAddSampleProducts(),devResetProducts:()=>api.devResetProducts(),
 devSetStatus:async(s)=>{const v=await api.devSetStatus(s);setSeller(v);return v},
 devReset:async()=>{await api.devReset();setSeller(null);setStatus("guest")},
 saveOnboardingDraft:async(d,s)=>{const v=await api.saveOnboardingDraft(d,s);setSeller(v);return v},
 getMockAccounts:()=>api.getMockAccounts()
 }),[api,status,seller,storageWarning,refresh]);
 return <C.Provider value={value}>{children}</C.Provider>
}
export function useSellerAuth(){const v=useContext(C);if(!v)throw new Error("SellerAuthProvider eksik");return v}
