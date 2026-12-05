import type {Metadata,Viewport} from "next";
import "../(shop)/globals.css";
import "../../src/seller/seller.css";
import {SellerAuthProvider} from "../../src/seller/SellerAuthContext";
export const metadata:Metadata={title:{default:"Buldabul Satıcı Merkezi",template:"%s | Buldabul Satıcı Merkezi"},robots:{index:false,follow:false}};
export const viewport:Viewport={width:"device-width",initialScale:1,viewportFit:"cover"};
export default function SellerRootLayout({children}:{children:React.ReactNode}){return <html lang="tr"><body><SellerAuthProvider>{children}</SellerAuthProvider></body></html>}
