import type {Metadata} from "next";
import AuthPage from "../components/AuthPage";
export const metadata:Metadata={title:"Giriş Yap | Buldabul",robots:{index:false,follow:false}};
export default function GirisPage(){return <AuthPage initialMode="kayit"/>;}
