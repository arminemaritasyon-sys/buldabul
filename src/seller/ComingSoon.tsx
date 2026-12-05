"use client";
import {Package,Clapperboard} from "lucide-react";
export default function ComingSoon({type}:{type:"urun"|"video"}){const Icon=type==="urun"?Package:Clapperboard;return <div className="flex min-h-[55vh] flex-col items-center justify-center text-center"><div className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-[#ECECEC] text-[#888]"><Icon size={40} strokeWidth={1.4}/></div><h2 className="text-[20px] font-bold">Hazırlanıyor</h2><p className="mt-2 text-[14px] text-[#888]">Bu bölüm bir sonraki adımda geliyor</p></div>}
