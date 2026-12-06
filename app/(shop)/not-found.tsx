import type { Metadata } from "next";
import NotFoundContent from "./components/NotFoundContent";

export const metadata: Metadata = {
  title: "Sayfa Bulunamadı | Buldabul",
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  return <NotFoundContent development={process.env.NODE_ENV === "development"} />;
}
