import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "./components/AuthContext";
import { FavoritesProvider } from "./components/FavoritesContext";
import { FollowProvider } from "./components/FollowContext";
import { AddressProvider } from "./components/AddressContext";
import { NotificationPrefsProvider } from "./components/NotificationPrefsContext";
export const metadata: Metadata = { title:"Buldabul | Alışverişin yeni hali",description:"Sevdiğin içerik üreticilerinin seçtiği ürünleri Buldabul'da keşfet." };
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="tr"><body><AuthProvider><FavoritesProvider><FollowProvider><AddressProvider><NotificationPrefsProvider>{children}</NotificationPrefsProvider></AddressProvider></FollowProvider></FavoritesProvider></AuthProvider></body></html>}
