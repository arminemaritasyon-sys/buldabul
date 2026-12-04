import "./globals.css";
export const metadata = {
  title: "buldabul — Güvenle keşfet, birlikte satın al",
  description: "Sevdiğin içerik üreticilerinin seçtiği ürünleri güvenle keşfet ve satın al."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>;
}