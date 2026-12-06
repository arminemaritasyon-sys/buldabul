"use client";
import {createContext,useCallback,useContext,useEffect,useMemo,useState} from "react";
import {useMockAuth} from "./AuthContext";
import {createSharedAddress,deleteSharedAddress,getSharedAddresses,updateSharedAddress,type SharedAddress} from "../../../lib/customer-client";
export type AddressTitle="Ev"|"İş"|"Diğer";
export type AccountAddress={id:string;baslik:AddressTitle;ozelBaslik?:string;adSoyad:string;telefon:string;il:string;ilce:string;mahalle:string;acikAdres:string;postaKodu?:string;varsayilan:boolean;createdAt:number};
type AddressInput=Omit<AccountAddress,"id"|"createdAt"> & {id?:string;createdAt?:number};
type Value={addresses:AccountAddress[];add:(v:AddressInput)=>AccountAddress;update:(id:string,v:Partial<AddressInput>)=>void;remove:(id:string)=>AccountAddress|null;restore:(v:AccountAddress)=>void;setDefault:(id:string)=>void};
const C=createContext<Value|null>(null);
const mapAddress=(x:SharedAddress):AccountAddress=>({id:x.id,baslik:(["Ev","İş","Diğer"].includes(x.title)?x.title:"Diğer") as AddressTitle,ozelBaslik:["Ev","İş","Diğer"].includes(x.title)?"":x.title,adSoyad:x.recipient_name,telefon:x.phone,il:x.city,ilce:x.district,mahalle:x.neighborhood||"",acikAdres:x.address_line,postaKodu:x.postal_code||"",varsayilan:!!x.is_default,createdAt:Date.parse(x.created_at)||Date.now()});
const toShared=(x:AccountAddress):Omit<SharedAddress,"id"|"created_at">=>({title:x.ozelBaslik?.trim()||x.baslik,recipient_name:x.adSoyad,phone:x.telefon,city:x.il,district:x.ilce,neighborhood:x.mahalle||null,address_line:x.acikAdres,postal_code:x.postaKodu||null,is_default:x.varsayilan});
export function AddressProvider({children}:{children:React.ReactNode}){
 const {status}=useMockAuth();
 const [items,setItems]=useState<AccountAddress[]>([]);
 useEffect(()=>{if(status!=="authenticated"){setItems([]);return;}let live=true;getSharedAddresses().then(({items:rows})=>{if(live)setItems((rows||[]).map(mapAddress))}).catch(()=>{if(live)setItems([])});return()=>{live=false}},[status]);
 const add=useCallback((v:AddressInput)=>{if(items.length>=10)throw new Error("ADDRESS_LIMIT");const a:AccountAddress={...v,id:"pending-"+Date.now(),createdAt:Date.now(),varsayilan:items.length===0||!!v.varsayilan};setItems(old=>[...old.map(x=>({...x,varsayilan:a.varsayilan?false:x.varsayilan})),a]);createSharedAddress(toShared(a)).then(({item})=>setItems(old=>old.map(x=>x.id===a.id?mapAddress(item):x))).catch(()=>setItems(old=>old.filter(x=>x.id!==a.id)));return a},[items.length]);
 const update=useCallback((id:string,v:Partial<AddressInput>)=>{const current=items.find(x=>x.id===id);if(!current)return;const next={...current,...v};setItems(old=>old.map(x=>x.id===id?next:({...x,varsayilan:next.varsayilan?false:x.varsayilan})));if(!id.startsWith("pending-"))updateSharedAddress({id,...toShared(next),created_at:new Date(next.createdAt).toISOString()}).catch(()=>{})},[items]);
 const remove=useCallback((id:string)=>{const found=items.find(x=>x.id===id)||null;if(!found)return null;setItems(old=>{const rest=old.filter(x=>x.id!==id);if(found.varsayilan&&rest.length){rest.sort((a,b)=>b.createdAt-a.createdAt);rest[0]={...rest[0],varsayilan:true}}return rest});if(!id.startsWith("pending-"))deleteSharedAddress(id).catch(()=>{});return found},[items]);
 const restore=useCallback((v:AccountAddress)=>{const restored={...v,id:"pending-"+Date.now(),createdAt:Date.now()};setItems(old=>[restored,...old]);createSharedAddress(toShared(restored)).then(({item})=>setItems(old=>old.map(x=>x.id===restored.id?mapAddress(item):x))).catch(()=>setItems(old=>old.filter(x=>x.id!==restored.id)))},[]);
 const setDefault=useCallback((id:string)=>{const selected=items.find(x=>x.id===id);if(!selected)return;const next={...selected,varsayilan:true};setItems(old=>old.map(x=>({...x,varsayilan:x.id===id})));if(!id.startsWith("pending-"))updateSharedAddress({id,...toShared(next),created_at:new Date(next.createdAt).toISOString()}).catch(()=>{})},[items]);
 const value=useMemo(()=>({addresses:items,add,update,remove,restore,setDefault}),[items,add,update,remove,restore,setDefault]);
 return <C.Provider value={value}>{children}</C.Provider>;
}
export function useAddresses(){const v=useContext(C);if(!v)throw new Error("AddressProvider eksik");return v}
