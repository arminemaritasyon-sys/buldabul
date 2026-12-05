import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "./components/AuthContext";
export const metadata: Metadata = {
  title: "Buldabul | Alışverişin yeni hali",
  description: "Sevdiğin fenomenlerin seçtiği ürünleri Buldabul'da keşfet."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body><AuthProvider>{children}</AuthProvider></body></html>;
}