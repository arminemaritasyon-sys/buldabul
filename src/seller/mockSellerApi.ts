import type {Seller,SellerCounts,RegisterAccountData,SellerStatus,SellerDraft} from "./sellerTypes";
import type {SellerApi} from "./sellerApi";
import {sellerAll,sellerClear,sellerGet,sellerPut,sellerStorageUnavailable} from "./sellerDb";
import {usernameState} from "./sellerValidators";
const SESSION_KEY="buldabul_seller_session",SESSION_MS=7*24*60*60*1000;
const wait=()=>new Promise(r=>setTimeout(r,400+Math.floor(Math.random()*401)));
const error=(code:string)=>Object.assign(new Error(code),{code});
const testMode=()=>process.env.NODE_ENV==="development"||process.env.NEXT_PUBLIC_MOCK_SELLERS==="1";
let pending:RegisterAccountData|null=null, pendingContact:{type:"email"|"phone";value:string}|null=null;
const volatilePasswords=new Map<string,string>();
const testData=[
 {email:"satici@buldabul.com",telefon:"05330000001",ad:"Test",soyad:"Satıcı",kullaniciadi:"testsatici",magazaAdi:"Test Atölye",durum:"onaylandi" as const},
 {email:"bekleyen@buldabul.com",telefon:"05330000002",ad:"Bekleyen",soyad:"Satıcı",kullaniciadi:"bekleyensatici",magazaAdi:"Bekleyen Mağaza",durum:"incelemede" as const},
 {email:"red@buldabul.com",telefon:"05330000003",ad:"Red",soyad:"Satıcı",kullaniciadi:"redmagaza",magazaAdi:"Red Mağaza",durum:"reddedildi" as const,redNedeni:"Vergi numarası doğrulanamadı"},
 {email:"askida@buldabul.com",telefon:"05330000004",ad:"Askıda",soyad:"Satıcı",kullaniciadi:"askidamagaza",magazaAdi:"Askıda Mağaza",durum:"askida" as const,askiNedeni:"Hesap inceleme nedeniyle geçici olarak askıya alındı"},
];
const base=(x:Partial<Seller>&Pick<Seller,"id"|"ad"|"soyad"|"email"|"telefon"|"kullaniciadi"|"magazaAdi">):Seller=>({avatar:null,kapak:null,bio:"",etiketler:[],sosyal:{instagram:"testatolye"},takipciAraligi:"<10B",ticari:{tur:"sahis",unvan:"",vergiDairesi:"",vergiNo:"",il:"Antalya",ilce:"Kepez",acikAdres:"",eposta:x.email},kargo:{kargoyaVermeSuresi:"1-2 iş günü",iade:"14 gün içinde kolay iade"},tatil:{aktif:false},durum:"taslak",onboardingAdim:1,onaylariKabul:{saticiSozlesmesi:true,aydinlatma:true,ticariIleti:false,tarih:new Date().toISOString()},createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),...x});
async function all(){return sellerAll("saticilar")}
async function find(identifier:string){const n=identifier.trim().toLowerCase(),digits=n.replace(/\D/g,"");return (await all()).find(s=>s.email.toLowerCase()===n||s.telefon.replace(/\D/g,"")===digits||s.kullaniciadi.toLowerCase()===n)}
async function ensureSeeded(){if(!testMode())return;for(const x of testData){if(!(await find(x.email))){const s=base({id:"test-"+x.kullaniciadi,ad:x.ad,soyad:x.soyad,email:x.email,telefon:x.telefon,kullaniciadi:x.kullaniciadi,magazaAdi:x.magazaAdi,durum:x.durum,redNedeni:"redNedeni" in x?x.redNedeni:undefined,askiNedeni:"askiNedeni" in x?x.askiNedeni:undefined,avatar:null,bio:x.kullaniciadi==="testsatici"?"Günlük seçimler ve sevdiğim ürünler.":"",ticari:{tur:"sahis",unvan:"Test Atölye",vergiDairesi:"Antalya",vergiNo:"1234567890",il:"Antalya",ilce:"Kepez",acikAdres:"Örnek adres, Kepez, Antalya",eposta:x.email},onboardingAdim:x.durum==="taslak"?2:4});await sellerPut("saticilar",s)}}}
// Gerçek backend oturumu yalnızca panel origininde host-only çerezle kurar: Domain özniteliği yok, HttpOnly, Secure, SameSite=Lax.
function saveSession(id:string){try{localStorage.setItem(SESSION_KEY,JSON.stringify({saticiId:id,expiresAt:Date.now()+SESSION_MS}))}catch{}}
function clearSession(){try{localStorage.removeItem(SESSION_KEY)}catch{}}
async function current(){try{const raw=localStorage.getItem(SESSION_KEY);if(!raw)return null;const s=JSON.parse(raw) as {saticiId:string;expiresAt:number};if(!s.saticiId||s.expiresAt<Date.now()){clearSession();return null}return await sellerGet("saticilar",s.saticiId)||null}catch{return null}}
async function update(partial:Partial<Seller>){const s=await current();if(!s)throw error("NETWORK");if(s.durum==="askida")throw error("NETWORK");const next={...s,...partial,updatedAt:new Date().toISOString()};await sellerPut("saticilar",next);return next}
export const mockSellerApi:SellerApi={
 async login(identifier,password){await wait();await ensureSeeded();const s=await find(identifier);if(!s||!password)throw error("INVALID_CREDENTIALS");const test=testData.find(x=>x.email===s.email);if(test&&password!=="Satici1234")throw error("INVALID_CREDENTIALS");if(!test&&volatilePasswords.has(s.id)&&volatilePasswords.get(s.id)!==password)throw error("INVALID_CREDENTIALS");saveSession(s.id);return s},
 async logout(){await wait();clearSession()},
 async getMe(){await ensureSeeded();await sellerAll("saticilar");return current()},
 async registerAccount(data){await wait();await ensureSeeded();if((await all()).some(s=>s.email.toLowerCase()===data.email.toLowerCase()))throw error("EMAIL_EXISTS");if((await all()).some(s=>s.telefon.replace(/\D/g,"")===data.telefon.replace(/\D/g,"")))throw error("PHONE_EXISTS");if(!data.password||data.password.length<8)throw error("NETWORK");pending=data},
 async verifyOtp(code){await wait();if(code!=="123456")throw error("OTP_INVALID");if(!pending)throw error("NETWORK");const id="seller-"+crypto.randomUUID();const s=base({id,ad:pending.ad,soyad:pending.soyad,email:pending.email.toLowerCase(),telefon:pending.telefon,kullaniciadi:"",magazaAdi:"",onaylariKabul:{...pending.onaylariKabul,tarih:new Date().toISOString()},onboardingAdim:2});volatilePasswords.set(id,pending.password);pending=null;await sellerPut("saticilar",s);saveSession(id);return s},
 async resendOtp(){await wait()},
 async checkUsername(u){await wait();const state=usernameState(u);if(state!=="musait")return state;const taken=["elifmoda","denizhome","modaatolye","yenifenomen","testsatici"];if(taken.includes(u.toLowerCase())||(await all()).some(s=>s.kullaniciadi.toLowerCase()===u.toLowerCase()))return "alinmis";return "musait"},
 async saveStoreProfile(p){await wait();const s=await current();if(!s)throw error("NETWORK");return update({...p,magazaAdi:p.magazaAdi??s.magazaAdi,kullaniciadi:p.kullaniciadi??s.kullaniciadi})},
 async saveBusinessInfo(p){await wait();const s=await current();if(!s)throw error("NETWORK");return update({ticari:{...s.ticari,...p}})},
 async saveShippingSettings(p){await wait();const s=await current();if(!s)throw error("NETWORK");return update({kargo:{...s.kargo,...p}})},
 async setVacation(input){await wait();return update({tatil:input})},
 async submitApplication(){await wait();const s=await current();if(!s)throw error("NETWORK");if(!s.magazaAdi||!s.kullaniciadi||!s.ticari.vergiNo)throw error("NETWORK");return update({durum:"incelemede",onboardingAdim:4})},
 async changePassword(currentPassword,next){await wait();const s=await current();if(!s)throw error("NETWORK");const test=testData.some(x=>x.email===s.email);if(test&&currentPassword!=="Satici1234"||!test&&volatilePasswords.get(s.id)!==currentPassword)throw error("WRONG_PASSWORD");if(currentPassword===next)throw error("SAME_PASSWORD");if(next.length<8||!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(next)||!/[0-9]/.test(next))throw error("NETWORK");if(!test)volatilePasswords.set(s.id,next)},
 async requestContactChange(input){await wait();pendingContact=input},
 async confirmContactChange(code){await wait();if(code!=="123456"||!pendingContact)throw error("OTP_INVALID");const s=await current();if(!s)throw error("NETWORK");const patch=pendingContact.type==="email"?{email:pendingContact.value}:{telefon:pendingContact.value};pendingContact=null;return update(patch)},
 async forgotPassword(identifier,step,data){await wait();if(step==="verify"&&data?.code!=="123456")throw error("OTP_INVALID");if(step==="reset"&&(!data?.password||data.password.length<8))throw error("NETWORK");/* Hesabın varlığı hiçbir adımda açıklanmaz. */void identifier},
 async getCounts(){await wait();return {yayindaVideo:0,yayindaUrun:0,taslak:0,incelemede:0} as SellerCounts},
 async devSetStatus(status){await wait();const s=await current();if(!s)throw error("NETWORK");const next={...s,durum:status,updatedAt:new Date().toISOString()};await sellerPut("saticilar",next);return next},
 async devReset(){await wait();clearSession();volatilePasswords.clear();pending=null;await sellerClear()},
 async saveOnboardingDraft(draft:SellerDraft,step){await wait();const s=await current();if(!s)throw error("NETWORK");return update({...draft.store,ticari:{...s.ticari,...draft.business},kargo:{...s.kargo,...draft.shipping},onboardingAdim:step})},
 getStorageWarning(){return sellerStorageUnavailable()},
 getMockAccounts(){return testMode()?testData.map(x=>({email:x.email,label:x.magazaAdi,status:x.durum})):[]}
};
