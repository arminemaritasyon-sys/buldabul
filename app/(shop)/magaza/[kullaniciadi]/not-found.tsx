import Link from "next/link";
import {getSuggestions} from "../../../../data/searchService";
import {discoverCreators} from "../../../../data/discoverVideos";
export default function StoreNotFound(){return <main className="store-notfound"><div className="store-notfound-icon">404</div><h1>Mağaza bulunamadı veya şu an aktif değil</h1><p>Aradığın mağaza kapatılmış ya da adresi değişmiş olabilir.</p><div className="store-notfound-actions"><Link href="/">Ana Sayfaya Dön</Link><Link href="/kesfet">Keşfet'e Git</Link></div><h2>Popüler İçerik Üreticileri</h2><div className="store-popular">{discoverCreators.map(c=><Link href={"/magaza/"+c.username} key={c.username}><span>{c.name.slice(0,1)}</span><small>@{c.username}</small></Link>)}</div></main>}
