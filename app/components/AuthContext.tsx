"use client";
import { createContext, useContext, useMemo, useState } from "react";
export type DrawerUser={name:string;avatar:string};
type AuthValue={isLoggedIn:boolean;user:DrawerUser|null;setMockUser:(user:DrawerUser|null)=>void};
const AuthContext=createContext<AuthValue>({isLoggedIn:false,user:null,setMockUser:()=>{}});
export function AuthProvider({children}:{children:React.ReactNode}){const [user,setUser]=useState<DrawerUser|null>(null);const value=useMemo(()=>({isLoggedIn:!!user,user,setMockUser:setUser}),[user]);return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>}
export const useMockAuth=()=>useContext(AuthContext);
