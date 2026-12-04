"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
export function Footer(){
  const pathname=usePathname();
  const accountArea=["/hesabim","/siparislerim","/favoriler","/satis-yap","/adreslerim","/ayarlar"].some((p)=>pathname===p||pathname.startsWith(p+"/"))||pathname.startsWith("/siparis/");
  if(pathname.startsWith("/kesfet")||accountArea)return null;
  return <footer className="bg-white border-t border-line mt-12"><div className="max-w-[1280px] mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-6"><div><b>Buldabul</b><Link className="block text-muted mt-3" href="/hakkimizda">Hakkımızda</Link><Link className="block text-muted mt-3" href="/iletisim">İletişim</Link></div><div><b>Yardım</b><Link className="block text-muted mt-3" href="/yardim">Yardım Merkezi</Link><Link className="block text-muted mt-3" href="/iade-iptal">İade ve İptal</Link></div><div><b>Satıcılar</b><Link className="block text-muted mt-3" href="/satis-yap">Fenomen olarak satış yap</Link></div><div><b>Yasal</b><Link className="block text-muted mt-3" href="/gizlilik-kvkk">Gizlilik ve KVKK</Link><Link className="block text-muted mt-3" href="/mesafeli-satis-sozlesmesi">Mesafeli Satış</Link></div><p className="col-span-2 md:col-span-4 border-t border-line pt-5 text-xs text-muted">© 2026 Buldabul. Fenomenlerin Pazaryeri.</p></div></footer>;
}
