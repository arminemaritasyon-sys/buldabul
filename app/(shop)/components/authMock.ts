// Gerçek backend'de şifre asla istemcide saklanmaz, doğrulama sunucuda yapılır
// Gerçek kullanım için Google/Apple OAuth kurulumu ve backend gerekir.
export type AuthErrorCode = "INVALID_CREDENTIALS" | "WRONG_PASSWORD" | "SAME_PASSWORD" | "EMAIL_EXISTS" | "PHONE_EXISTS" | "OTP_INVALID" | "TOO_MANY_ATTEMPTS" | "NETWORK";
export type AuthUser = { id:string; ad:string; soyad:string; name:string; email:string; telefon:string; avatar:string; marketingEmail?:boolean; marketingSms?:boolean; dogumTarihi?:string|null; cinsiyet?:"kadin"|"erkek"|null };
export type RegisterData = { adSoyad:string; email:string; telefon:string; password:string; marketing:boolean };
export const TEST_OTP = "123456";
const TEST_USER: AuthUser = { id:"mock-elif", ad:"Elif", soyad:"Yılmaz", name:"Elif Yılmaz", email:"test@buldabul.com", telefon:"05320000000", avatar:"",marketingEmail:false,marketingSms:false };
const wait = () => new Promise(resolve => setTimeout(resolve, 600 + Math.floor(Math.random()*301)));
const readUsers = ():AuthUser[] => { try { return JSON.parse(localStorage.getItem("buldabul_users")||"[]"); } catch { return []; } };
const writeSession = (user:AuthUser) => localStorage.setItem("buldabul_auth",JSON.stringify(user));
const err = (code:AuthErrorCode) => Object.assign(new Error(code),{code});
export async function mockLogin(identifier:string,password:string):Promise<AuthUser>{
 await wait();
 const key="buldabul_login_attempts", lock="buldabul_login_lock";
 const until=Number(sessionStorage.getItem(lock)||0);
 if(until>Date.now()) throw err("TOO_MANY_ATTEMPTS");
 const id=identifier.trim().toLocaleLowerCase("tr-TR").replace(/\s/g,"");
 const registered=readUsers().find(u=>u.email.toLocaleLowerCase()===id||u.telefon===id.replace(/\D/g,""));
 const isTest=(id==="test@buldabul.com"||id==="05320000000"||id==="5320000000")&&password==="Test1234";
 const user=isTest?TEST_USER:registered&&password.length>=8?registered:null;
 if(!user){const n=Number(sessionStorage.getItem(key)||0)+1;if(n>=5){sessionStorage.setItem(lock,String(Date.now()+30000));sessionStorage.removeItem(key);}else sessionStorage.setItem(key,String(n));throw err("INVALID_CREDENTIALS");}
 sessionStorage.removeItem(key);sessionStorage.removeItem(lock);writeSession(user);return user;
}
export async function mockStartRegister(data:RegisterData):Promise<void>{
 await wait();
 const email=data.email.trim().toLowerCase(),phone=data.telefon.replace(/\D/g,"");
 if(email==="test@buldabul.com")throw err("EMAIL_EXISTS");
 if(phone==="05320000000"||phone==="5320000000")throw err("PHONE_EXISTS");
 if(readUsers().some(u=>u.email.toLowerCase()===email))throw err("EMAIL_EXISTS");
 if(readUsers().some(u=>u.telefon.replace(/\D/g,"")===phone))throw err("PHONE_EXISTS");
 sessionStorage.setItem("buldabul_pending_register",JSON.stringify({adSoyad:data.adSoyad,email,telefon:phone,marketing:data.marketing}));
}
export async function mockVerifyOtp(code:string):Promise<AuthUser>{
 await wait();if(code!==TEST_OTP)throw err("OTP_INVALID");
 const raw=sessionStorage.getItem("buldabul_pending_register");if(!raw)throw err("NETWORK");
 const d=JSON.parse(raw),parts=d.adSoyad.trim().split(/\s+/),user:AuthUser={id:"user-"+Date.now(),ad:parts[0],soyad:parts.slice(1).join(" "),name:d.adSoyad,email:d.email,telefon:d.telefon,avatar:"",marketingEmail:!!d.marketing,marketingSms:!!d.marketing,dogumTarihi:null,cinsiyet:null};
 const users=readUsers();users.push(user);localStorage.setItem("buldabul_users",JSON.stringify(users));writeSession(user);sessionStorage.removeItem("buldabul_pending_register");return user;
}
export async function mockResetPassword(identifier:string,newPassword?:string):Promise<void>{await wait();if(newPassword&&newPassword.length<8)throw err("INVALID_CREDENTIALS");}
export async function mockSocialLogin(_provider:"google"|"apple"):Promise<AuthUser>{await wait();writeSession(TEST_USER);return TEST_USER;}
export async function mockLogout():Promise<void>{await wait();localStorage.removeItem("buldabul_auth");}
export function readMockSession():AuthUser|null{try{return JSON.parse(localStorage.getItem("buldabul_auth")||"null");}catch{return null;}}
export const mockTestUser=TEST_USER;
