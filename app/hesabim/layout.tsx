import type {Metadata} from "next";
import AccountLayout from "./AccountLayout";
export const metadata:Metadata={title:"Hesabım | Buldabul",robots:{index:false,follow:false}};
export default function Layout({children}:{children:React.ReactNode}){return <AccountLayout>{children}</AccountLayout>}
