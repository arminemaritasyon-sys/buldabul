import {redirect} from "next/navigation";
import {sellerHref} from "../../../src/seller/sellerUrl";
export default function SellerApplyRedirect(){redirect(sellerHref("/kayit"))}
