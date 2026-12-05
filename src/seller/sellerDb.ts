// Backend gelince sadece mockSellerApi.ts yerine gerçek adaptör yazılır; şifre asla istemcide saklanmaz, doğrulama sunucuda yapılır.
import {openDB,type IDBPDatabase,type DBSchema} from "idb";
import type {Seller} from "./sellerTypes";
interface SellerDB extends DBSchema{
 saticilar:{key:string;value:Seller;indexes:{email:string;telefon:string;kullaniciadi:string}};
 urunler:{key:string;value:{id:string;saticiId:string;durum:string;updatedAt:string};indexes:{saticiId:string;durum:string;updatedAt:string}};
 videolar:{key:string;value:{id:string;saticiId:string;durum:string;updatedAt:string};indexes:{saticiId:string;durum:string;updatedAt:string}};
 dosyalar:{key:string;value:{id:string;saticiId:string;blob:Blob;tur:"gorsel"|"video"};indexes:{saticiId:string;tur:string}};
}
type Name="saticilar"|"urunler"|"videolar"|"dosyalar";type Value<K extends Name>=SellerDB[K]["value"];
const DB_NAME="buldabul_seller",DB_VERSION=1;
let dbPromise:Promise<IDBPDatabase<SellerDB>>|null=null,fallback=false;
const memory:{saticilar:Map<string,Seller>;urunler:Map<string,Value<"urunler">>;videolar:Map<string,Value<"videolar">>;dosyalar:Map<string,Value<"dosyalar">>}={saticilar:new Map(),urunler:new Map(),videolar:new Map(),dosyalar:new Map()};
const memoryStore=(store:Name)=>(memory as unknown as Record<Name,Map<string,{id:string}>>)[store];
const isQuota=(e:unknown)=>typeof DOMException!=="undefined"&&e instanceof DOMException&&e.name==="QuotaExceededError";
async function switchToMemory(){if(fallback)return;try{const d=await db();const [a,b,v,f]=await Promise.all([d.getAll("saticilar"),d.getAll("urunler"),d.getAll("videolar"),d.getAll("dosyalar")]);a.forEach(x=>memory.saticilar.set(x.id,x));b.forEach(x=>memory.urunler.set(x.id,x));v.forEach(x=>memory.videolar.set(x.id,x));f.forEach(x=>memory.dosyalar.set(x.id,x))}catch{}fallback=true}
async function db(){if(typeof indexedDB==="undefined")throw new Error("IDB_UNAVAILABLE");if(!dbPromise)dbPromise=openDB<SellerDB>(DB_NAME,DB_VERSION,{upgrade(d){if(!d.objectStoreNames.contains("saticilar")){const s=d.createObjectStore("saticilar",{keyPath:"id"});s.createIndex("email","email");s.createIndex("telefon","telefon");s.createIndex("kullaniciadi","kullaniciadi")}if(!d.objectStoreNames.contains("urunler")){const s=d.createObjectStore("urunler",{keyPath:"id"});s.createIndex("saticiId","saticiId");s.createIndex("durum","durum");s.createIndex("updatedAt","updatedAt")}if(!d.objectStoreNames.contains("videolar")){const s=d.createObjectStore("videolar",{keyPath:"id"});s.createIndex("saticiId","saticiId");s.createIndex("durum","durum");s.createIndex("updatedAt","updatedAt")}if(!d.objectStoreNames.contains("dosyalar")){const s=d.createObjectStore("dosyalar",{keyPath:"id"});s.createIndex("saticiId","saticiId");s.createIndex("tur","tur")}}});return dbPromise}
export async function sellerGet<K extends Name>(store:K,id:string):Promise<Value<K>|undefined>{try{if(fallback)return memoryStore(store).get(id) as Value<K>|undefined;return await (await db()).get(store,id)}catch{await switchToMemory();return memoryStore(store).get(id) as Value<K>|undefined}}
export async function sellerPut<K extends Name>(store:K,value:Value<K>):Promise<void>{try{if(fallback){memoryStore(store).set((value as {id:string}).id,value as {id:string});return}await (await db()).put(store,value)}catch(e){if(isQuota(e)||e instanceof Error){await switchToMemory();memoryStore(store).set((value as {id:string}).id,value as {id:string})}else throw e}}
export async function sellerAll<K extends Name>(store:K):Promise<Value<K>[]>{try{if(fallback)return [...memoryStore(store).values()] as Value<K>[];return await (await db()).getAll(store)}catch{await switchToMemory();return [...memoryStore(store).values()] as Value<K>[]}}
export async function sellerDelete<K extends Name>(store:K,id:string){try{if(fallback){memoryStore(store).delete(id);return}await (await db()).delete(store,id)}catch{await switchToMemory();memoryStore(store).delete(id)}}
export async function sellerClear(){for(const s of Object.keys(memory) as Name[])memoryStore(s).clear();try{const d=await db();await Promise.all((Object.keys(memory) as Name[]).map(s=>d.clear(s)))}catch{fallback=true}}
export const sellerStorageUnavailable=()=>fallback;
