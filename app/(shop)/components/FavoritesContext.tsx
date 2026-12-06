"use client";
import {createContext,useCallback,useContext,useEffect,useMemo,useState} from "react";
import {useMockAuth} from "./AuthContext";
import {getSharedFavorites,addSharedFavorite,toggleSharedFavorite,customerApi} from "../../../lib/customer-client";
export type FavoriteSource={type:"discover";videoId:number}|null;
export type FavoriteRecord={productId:number|string;addedAt:number;savedPrice:number;source:FavoriteSource;notifyWhenInStock:boolean};
const KEY="buldabul_favorites_v2",OLD="buldabul_favorites";
type Value={favorites:FavoriteRecord[];count:number;isFavorite:(id:number|string)=>boolean;toggle:(id:number|string,savedPrice?:number,source?:FavoriteSource)=>void;addFavorite:(id:number|string,savedPrice:number,source?:FavoriteSource)=>void;removeFavorite:(id:number|string)=>FavoriteRecord|null;restoreFavorite:(record:FavoriteRecord,index?:number)=>void;setNotify:(id:number|string,value:boolean)=>void;replaceFavorites:(items:FavoriteRecord[])=>void};
const C=createContext<Value|null>(null);
function valid(v:any):v is FavoriteRecord{return !!v&&(typeof v.productId==="string"&&v.productId.length>0||Number.isFinite(v.productId))&&Number.isFinite(v.addedAt)&&Number.isFinite(v.savedPrice)}
function read():FavoriteRecord[]{try{const raw=localStorage.getItem(KEY);if(raw){const parsed=JSON.parse(raw);return Array.isArray(parsed)?parsed.filter(valid).filter(x=>typeof x.productId==="number"):[]}const old=JSON.parse(localStorage.getItem(OLD)||"[]");if(Array.isArray(old)){const migrated=old.filter((x:any)=>Number.isFinite(Number(x))).map((x:number)=>({productId:Number(x),addedAt:Date.now(),savedPrice:0,source:null,notifyWhenInStock:false}));localStorage.setItem(KEY,JSON.stringify(migrated));return migrated}}catch{}return []}
function write(items:FavoriteRecord[]){try{localStorage.setItem(KEY,JSON.stringify(items.filter(x=>typeof x.productId==="number")))}catch{}}
export function FavoritesProvider({children}:{children:React.ReactNode}){
 const [items,setItems]=useState<FavoriteRecord[]>([]),[ready,setReady]=useState(false);
 const {status,isLoggedIn}=useMockAuth();
 useEffect(()=>{
  if(status==="loading")return;
  let live=true;
  const local=read();
  setItems(local);
  if(isLoggedIn)getSharedFavorites().then(({items:rows})=>{if(!live)return;const server=(rows||[]).map((x:any)=>({productId:String(x.id),addedAt:Date.parse(x.createdAt||"")||Date.now(),savedPrice:(Number(x.fiyat)||0)/100,source:null,notifyWhenInStock:false}));setItems([...server,...local]);}).catch(()=>{});
  setReady(true);
  return()=>{live=false};
 },[status,isLoggedIn]);
 const commit=useCallback((next:FavoriteRecord[])=>{setItems(next);if(ready)write(next)},[ready]);
 const addFavorite=useCallback((id:number|string,price:number,source:FavoriteSource=null)=>{
  if(typeof id==="string"){setItems(current=>current.some(x=>x.productId===id)?current:[{productId:id,addedAt:Date.now(),savedPrice:Math.max(0,Math.round(price)),source,notifyWhenInStock:false},...current]);addSharedFavorite(id).catch(()=>{});return;}
  setItems(current=>{if(current.some(x=>x.productId===id))return current;const next=[{productId:id,addedAt:Date.now(),savedPrice:Math.max(0,Math.round(price)),source,notifyWhenInStock:false},...current];write(next);return next});
 },[]);
 const toggle=useCallback((id:number|string,price=0,source:FavoriteSource=null)=>{
  if(typeof id==="string"){const exists=items.some(x=>x.productId===id);setItems(current=>exists?current.filter(x=>x.productId!==id):[{productId:id,addedAt:Date.now(),savedPrice:Math.max(0,Math.round(price)),source,notifyWhenInStock:false},...current]);toggleSharedFavorite(id).catch(()=>{});return;}
  setItems(current=>{const next=current.some(x=>x.productId===id)?current.filter(x=>x.productId!==id):[{productId:id,addedAt:Date.now(),savedPrice:Math.max(0,Math.round(price)),source,notifyWhenInStock:false},...current];write(next);return next});
 },[items]);
 const removeFavorite=useCallback((id:number|string)=>{const removed=items.find(x=>x.productId===id)||null;if(!removed)return null;setItems(current=>current.filter(x=>x.productId!==id));if(typeof id==="string")customerApi("/api/customer/favorites",{method:"POST",body:JSON.stringify({action:"remove",productId:id})}).catch(()=>{});else write(items.filter(x=>x.productId!==id));return removed},[items]);
 const restoreFavorite=useCallback((record:FavoriteRecord,index=0)=>{setItems(current=>{if(current.some(x=>x.productId===record.productId))return current;const next=[...current];next.splice(Math.max(0,Math.min(index,next.length)),0,record);if(typeof record.productId==="string")customerApi("/api/customer/favorites",{method:"POST",body:JSON.stringify({action:"add",productId:record.productId})}).catch(()=>{});else write(next);return next})},[]);
 const setNotify=useCallback((id:number|string,value:boolean)=>{setItems(current=>{const next=current.map(x=>x.productId===id?{...x,notifyWhenInStock:value}:x);write(next);return next})},[]);
 const value=useMemo<Value>(()=>({favorites:items,count:items.length,isFavorite:id=>items.some(x=>x.productId===id),toggle,addFavorite,removeFavorite,restoreFavorite,setNotify,replaceFavorites:commit}),[items,toggle,addFavorite,removeFavorite,restoreFavorite,setNotify,commit]);
 return <C.Provider value={value}>{children}</C.Provider>;
}
export function useFavorites(){const v=useContext(C);if(!v)throw new Error("useFavorites must be used within FavoritesProvider");return v}
export const FAVORITES_STORAGE_KEY=KEY;
