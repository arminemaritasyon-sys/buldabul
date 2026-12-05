// Backend gelince sadece bu dosyalar değişir.
import {reviewsMock,type MockReview} from "./reviewsMock";
import {questionsMock,type MockQuestion} from "./questionsMock";
const wait=()=>new Promise(r=>setTimeout(r,400));
export async function getReviews(productId:number,{filtre="all",siralama="new",cursor=0}:{filtre?:string;siralama?:string;cursor?:number}):Promise<{items:MockReview[];nextCursor:number|null}>{await wait();let rows=reviewsMock(productId);if(filtre==="photo")rows=rows.filter(x=>x.photos.length);else if(/^\d$/.test(filtre))rows=rows.filter(x=>x.rating===Number(filtre));if(siralama==="helpful")rows=[...rows].sort((a,b)=>b.helpful-a.helpful);if(siralama==="high")rows=[...rows].sort((a,b)=>b.rating-a.rating);if(siralama==="low")rows=[...rows].sort((a,b)=>a.rating-b.rating);const items=rows.slice(cursor,cursor+10);return{items,nextCursor:cursor+10<rows.length?cursor+10:null};}
export async function getQuestions(productId:number,{cursor=0}:{cursor?:number}={}):Promise<{items:MockQuestion[];nextCursor:number|null}>{await wait();const rows=questionsMock(productId);const items=rows.slice(cursor,cursor+10);return{items,nextCursor:cursor+10<rows.length?cursor+10:null};}
