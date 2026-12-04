import { notFound } from "next/navigation";
import { SellerRepo } from "@/lib/repositories/SellerRepo";
import { ProductRepo } from "@/lib/repositories/ProductRepo";
import { StoreFront } from "@/components/store/StoreFront";

export default async function Store({ params }: { params: Promise<{ handle: string }> }) {
  const seller = SellerRepo.byHandle((await params).handle);
  if (!seller) notFound();
  return <StoreFront seller={seller} products={ProductRepo.bySeller(seller.id)}/>;
}
