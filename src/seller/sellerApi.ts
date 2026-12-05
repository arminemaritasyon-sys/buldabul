// Backend gelince sadece mockSellerApi.ts yerine gerçek adaptör yazılır; şifre asla istemcide saklanmaz, doğrulama sunucuda yapılır.
import {mockSellerApi} from "./mockSellerApi";
import type {Seller,SellerCounts,RegisterAccountData,UsernameState,SellerDraft,SellerStatus,Urun,ProductStatus,Video,VideoStatus} from "./sellerTypes";
export interface SellerApi{
 login(identifier:string,password:string):Promise<Seller>;logout():Promise<void>;getMe():Promise<Seller|null>;
 registerAccount(data:RegisterAccountData):Promise<void>;verifyOtp(code:string):Promise<Seller>;resendOtp():Promise<void>;
 checkUsername(username:string):Promise<UsernameState>;
 saveStoreProfile(partial:Partial<Seller>):Promise<Seller>;saveBusinessInfo(partial:Partial<Seller["ticari"]>):Promise<Seller>;
 saveShippingSettings(partial:Partial<Seller["kargo"]>):Promise<Seller>;setVacation(input:{aktif:boolean;bitis?:string}):Promise<Seller>;
 submitApplication():Promise<Seller>;changePassword(current:string,next:string):Promise<void>;
 requestContactChange(input:{type:"email"|"phone";value:string}):Promise<void>;confirmContactChange(code:string):Promise<Seller>;
 forgotPassword(identifier:string,step:"request"|"verify"|"reset",data?:{code?:string;password?:string}):Promise<void>;
 getCounts():Promise<SellerCounts>;listProducts():Promise<Urun[]>;getProduct(id:string):Promise<Urun|null>;saveProduct(product:Urun):Promise<Urun>;putImage(blob:Blob):Promise<string>;getImage(id:string):Promise<Blob|null>;getProductVideoUsage(id:string):Promise<number>;deleteImage(id:string):Promise<void>;duplicateProduct(id:string):Promise<Urun>;setProductStatus(id:string,status:ProductStatus):Promise<Urun>;deleteProduct(id:string):Promise<void>;restoreProduct(id:string):Promise<Urun>;getStorageInfo():Promise<{usage:number;quota:number;percent:number}>;listVideos():Promise<Video[]>;getVideo(id:string):Promise<Video|null>;createVideoDraft(file:File,meta:{sure:number;genislik:number;yukseklik:number;mime:string}):Promise<Video>;startUpload(id:string,options?:{onProgress?:(n:number)=>void;signal?:AbortSignal}):Promise<Video>;replaceVideoFile(id:string,file:File,meta:{sure:number;genislik:number;yukseklik:number;mime:string}):Promise<Video>;saveVideo(partial:Video):Promise<Video>;putCover(blob:Blob):Promise<string>;setVideoStatus(id:string,status:VideoStatus):Promise<Video>;setVideoPinned(id:string,pinned:boolean):Promise<Video>;deleteVideo(id:string):Promise<void>;restoreVideo(id:string):Promise<Video>;getVideoBlobUrl(id:string):Promise<string|null>;devResetVideos():Promise<void>;devAddSampleVideos():Promise<Video[]>;devAddSampleProducts():Promise<Urun[]>;devResetProducts():Promise<void>;devSetStatus(status:SellerStatus):Promise<Seller>;devReset():Promise<void>;
 saveOnboardingDraft(draft:SellerDraft,step:2|3|4):Promise<Seller>;getStorageWarning():boolean;getMockAccounts():Array<{email:string;label:string;status:SellerStatus}>;
}
export function getSellerApi():SellerApi{return mockSellerApi}
