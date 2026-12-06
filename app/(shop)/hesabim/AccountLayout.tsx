"use client";
import dynamic from "next/dynamic";
const AccountClient=dynamic(()=>import("../components/AccountClient"),{ssr:false,loading:()=> <div className="mx-auto max-w-[560px] animate-pulse p-4"><div className="mb-5 h-9 w-40 rounded bg-[#E7E7E7]"/><div className="mb-3 h-24 rounded-2xl bg-white"/><div className="mb-3 h-36 rounded-2xl bg-white"/><div className="h-48 rounded-2xl bg-white"/></div>});
export default function AccountLayout({children}:{children:React.ReactNode}){return <><AccountClient/>{children}</>}
