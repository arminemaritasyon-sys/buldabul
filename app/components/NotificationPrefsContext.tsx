"use client";
import {createContext,useCallback,useContext,useEffect,useMemo,useState} from "react";
import {useMockAuth} from "./AuthContext";
export type NotificationPrefs={priceDrop:boolean;backInStock:boolean;newVideo:boolean;marketingEmail:boolean;marketingSms:boolean;marketingUpdatedAt:string|null};
const defaults:NotificationPrefs={priceDrop:true,backInStock:true,newVideo:true,marketingEmail:false,marketingSms:false,marketingUpdatedAt:null};
const C=createContext<{prefs:NotificationPrefs;update:(p:Partial<NotificationPrefs>)=>void}|null>(null);
const key=(id:string)=>"buldabul_prefs_"+id;
export function NotificationPrefsProvider({children}:{children:React.ReactNode}){const {user,status}=useMockAuth();const [prefs,setPrefs]=useState(defaults);useEffect(()=>{if(status!=="authenticated"||!user?.id){setPrefs(defaults);return}try{const raw=localStorage.getItem(key(user.id));setPrefs(raw?{...defaults,...JSON.parse(raw)}:{...defaults,marketingEmail:!!user.marketingEmail,marketingSms:!!user.marketingSms})}catch{setPrefs(defaults)}},[status,user?.id]);const update=useCallback((p:Partial<NotificationPrefs>)=>{setPrefs(old=>{const marketing=("marketingEmail"in p)||("marketingSms"in p);const next={...old,...p,...(marketing?{marketingUpdatedAt:new Date().toISOString()}: {})};try{if(user?.id)localStorage.setItem(key(user.id),JSON.stringify(next))}catch{}return next})},[user?.id]);const value=useMemo(()=>({prefs,update}),[prefs,update]);return <C.Provider value={value}>{children}</C.Provider>}
export function useNotificationPrefs(){const v=useContext(C);if(!v)throw new Error("NotificationPrefsProvider eksik");return v}
