"use client";
import {createContext,useCallback,useContext,useEffect,useMemo,useState} from "react";
import {useMockAuth} from "./AuthContext";
import {getSharedNotificationPrefs,updateSharedNotificationPrefs,type SharedNotificationPrefs} from "../../../lib/customer-client";
export type NotificationPrefs=SharedNotificationPrefs;
const defaults:NotificationPrefs={priceDrop:true,backInStock:true,newVideo:true,marketingEmail:false,marketingSms:false,marketingUpdatedAt:null};
const C=createContext<{prefs:NotificationPrefs;update:(p:Partial<NotificationPrefs>)=>void}|null>(null);
export function NotificationPrefsProvider({children}:{children:React.ReactNode}){
 const {status}=useMockAuth();const [prefs,setPrefs]=useState(defaults);
 useEffect(()=>{if(status!=="authenticated"){setPrefs(defaults);return;}let live=true;getSharedNotificationPrefs().then(({prefs:next})=>{if(live)setPrefs({...defaults,...next})}).catch(()=>{if(live)setPrefs(defaults)});return()=>{live=false}},[status]);
 const update=useCallback((p:Partial<NotificationPrefs>)=>{setPrefs(old=>{const marketing=("marketingEmail"in p)||("marketingSms"in p);const next={...old,...p,...(marketing?{marketingUpdatedAt:new Date().toISOString()}: {})};updateSharedNotificationPrefs(p).then(({prefs:server})=>setPrefs({...defaults,...server})).catch(()=>{});return next})},[]);
 const value=useMemo(()=>({prefs,update}),[prefs,update]);return <C.Provider value={value}>{children}</C.Provider>;
}
export function useNotificationPrefs(){const v=useContext(C);if(!v)throw new Error("NotificationPrefsProvider eksik");return v}
