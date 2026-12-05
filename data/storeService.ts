// Backend gelince sadece bu dosyalar değişir.
import {getMockStore} from "./storeMock";
import {catalogProducts} from "./catalogMock";
import {discoverVideos} from "./discoverVideos";
import {searchProducts} from "./catalogService";
import type {ListingParams} from "./listingParams";
const wait=(n=360)=>new Promise(r=>setTimeout(r,n));
export async function getStoreByUsername(username:string){await wait(320);return getMockStore(username)}
export async function getStoreProducts(username:string,p:ListingParams){return searchProducts(p,username)}
export async function getStoreVideos(username:string,{siralama="yeni",cursor=0}:{siralama?:"yeni"|"populer";cursor?:number}={}){await wait(380);const store=getMockStore(username);if(!store)return{videos:[],nextCursor:null};let items=discoverVideos.filter(v=>v.influencer.username===username).map(v=>({...v,sabit:store.sabitVideoIdleri.includes(v.id)}));const missing=Math.max(0,store.videoSayisi-items.length);if(missing){const pics=["photo-1529139574466-a303027c1d8b","photo-1483985988355-763728e1935b","photo-1548036328-c9fa89d128fa","photo-1616486338812-3dadae4b4ace"];const extra=Array.from({length:missing},(_,i)=>{const id=11+i;return{id,videoUrl:"",posterUrl:"https://images.unsplash.com/"+pics[i%pics.length]+"?auto=format&fit=crop&w=500&q=80",influencer:{username,name:store.ad,avatar:"",followers:"",verified:store.verified},description:"",hashtags:[],likes:1200+i*93,comments:0,shares:0,badge:store.yeniVideo&&i===0?"YENİ" as const:null,audio:"",product:catalogProducts[i%catalogProducts.length] as any,sabit:store.sabitVideoIdleri.includes(id)}});items=[...items,...extra]}if(siralama==="populer")items.sort((a,b)=>b.likes-a.likes);else items.sort((a,b)=>Number(b.sabit)-Number(a.sabit)||b.id-a.id);const start=Math.max(0,cursor);return{videos:items.slice(start,start+18),nextCursor:start+18<items.length?String(start+18):null};}
