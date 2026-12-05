// Backend gelince sadece mockSellerApi.ts yerine gerçek adaptör yazılır; şifre asla istemcide saklanmaz, doğrulama sunucuda yapılır.
import {mockSellerApi} from "./mockSellerApi";
import type {Seller,SellerCounts,RegisterAccountData,UsernameState,SellerDraft,SellerStatus} from "./sellerTypes";
export interface SellerApi{
 login(identifier:string,password:string):Promise<Seller>;logout():Promise<void>;getMe():Promise<Seller|null>;
 registerAccount(data:RegisterAccountData):Promise<void>;verifyOtp(code:string):Promise<Seller>;resendOtp():Promise<void>;
 checkUsername(username:string):Promise<UsernameState>;
 saveStoreProfile(partial:Partial<Seller>):Promise<Seller>;saveBusinessInfo(partial:Partial<Seller["ticari"]>):Promise<Seller>;
 saveShippingSettings(partial:Partial<Seller["kargo"]>):Promise<Seller>;setVacation(input:{aktif:boolean;bitis?:string}):Promise<Seller>;
 submitApplication():Promise<Seller>;changePassword(current:string,next:string):Promise<void>;
 requestContactChange(input:{type:"email"|"phone";value:string}):Promise<void>;confirmContactChange(code:string):Promise<Seller>;
 forgotPassword(identifier:string,step:"request"|"verify"|"reset",data?:{code?:string;password?:string}):Promise<void>;
 getCounts():Promise<SellerCounts>;devSetStatus(status:SellerStatus):Promise<Seller>;devReset():Promise<void>;
 saveOnboardingDraft(draft:SellerDraft,step:2|3|4):Promise<Seller>;getStorageWarning():boolean;getMockAccounts():Array<{email:string;label:string;status:SellerStatus}>;
}
export function getSellerApi():SellerApi{return mockSellerApi}
