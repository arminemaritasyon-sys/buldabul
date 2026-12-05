"use client";
import {createContext,useContext,useEffect,useMemo,useState} from "react";
import {mockLogin,mockLogout,mockResetPassword,mockSocialLogin,mockStartRegister,mockVerifyOtp,readMockSession,type AuthUser,type RegisterData} from "./authMock";
export type DrawerUser = {name:string;ad?:string;avatar:string;soyad?:string;email?:string;telefon?:string;id?:string};
type AuthStatus="loading"|"authenticated"|"guest";
type AuthValue={status:AuthStatus;isLoggedIn:boolean;user:(AuthUser&DrawerUser)|null;setMockUser:(user:DrawerUser|null)=>void;login:(identifier:string,password:string)=>Promise<AuthUser>;startRegister:(data:RegisterData)=>Promise<void>;verifyOtp:(code:string)=>Promise<AuthUser>;resetPassword:(identifier:string,newPassword?:string)=>Promise<void>;socialLogin:(provider:"google"|"apple")=>Promise<AuthUser>;logout:()=>Promise<void>};
const AuthContext=createContext<AuthValue>({status:"loading",isLoggedIn:false,user:null,setMockUser:()=>{},login:async()=>{throw new Error("NETWORK")},startRegister:async()=>{},verifyOtp:async()=>{throw new Error("NETWORK")},resetPassword:async()=>{},socialLogin:async()=>{throw new Error("NETWORK")},logout:async()=>{}});
export function AuthProvider({children}:{children:React.ReactNode}){
 const [status,setStatus]=useState<AuthStatus>("loading"),[user,setUser]=useState<AuthUser|null>(null);
 useEffect(()=>{const saved=readMockSession();setUser(saved);setStatus(saved?"authenticated":"guest")},[]);
 const setMockUser=(value:DrawerUser|null)=>{const next=value?{id:value.id||"mock-user",ad:value.ad||value.name.split(" ")[0],soyad:value.soyad||value.name.split(" ").slice(1).join(" "),name:value.name,email:value.email||"",telefon:value.telefon||"",avatar:value.avatar}:null;setUser(next);setStatus(next?"authenticated":"guest");if(next)localStorage.setItem("buldabul_auth",JSON.stringify(next));else localStorage.removeItem("buldabul_auth");};
 const value=useMemo<AuthValue>(()=>({status,isLoggedIn:status==="authenticated",user:user?{...user,name:user.name||[user.ad,user.soyad].filter(Boolean).join(" "),ad:user.ad,avatar:user.avatar}:null,setMockUser,login:async(i,p)=>{const u=await mockLogin(i,p);setUser(u);setStatus("authenticated");return u;},startRegister:mockStartRegister,verifyOtp:async(c)=>{const u=await mockVerifyOtp(c);setUser(u);setStatus("authenticated");return u;},resetPassword:mockResetPassword,socialLogin:async(p)=>{const u=await mockSocialLogin(p);setUser(u);setStatus("authenticated");return u;},logout:async()=>{await mockLogout();setUser(null);setStatus("guest");}}),[status,user]);
 return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useMockAuth=()=>useContext(AuthContext);
