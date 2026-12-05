import type {FavoriteRecord} from "../app/(shop)/components/FavoritesContext";
export type FavoriteFilter="all"|"price-drop"|"in-stock"|"discover";
export type FavoriteSort="recent"|"low"|"high"|"discount";
export function hasPriceDrop(savedPrice:number,currentPrice:number){return savedPrice>0&&currentPrice<savedPrice}
export function priceDropPercent(savedPrice:number,currentPrice:number){return hasPriceDrop(savedPrice,currentPrice)?Math.round((savedPrice-currentPrice)/savedPrice*100):0}
export function filterFavorites<T extends {record:FavoriteRecord;price:number;stock:number}>(items:T[],filter:FavoriteFilter){switch(filter){case"price-drop":return items.filter(x=>hasPriceDrop(x.record.savedPrice,x.price*100));case"in-stock":return items.filter(x=>x.stock>0);case"discover":return items.filter(x=>!!x.record.source);default:return items}}
export function sortFavorites<T extends {record:FavoriteRecord;price:number;stock:number}>(items:T[],sort:FavoriteSort){const copy=[...items];switch(sort){case"low":return copy.sort((a,b)=>a.price-b.price);case"high":return copy.sort((a,b)=>b.price-a.price);case"discount":return copy.sort((a,b)=>priceDropPercent(b.record.savedPrice,b.price*100)-priceDropPercent(a.record.savedPrice,a.price*100));default:return copy.sort((a,b)=>b.record.addedAt-a.record.addedAt)}}
