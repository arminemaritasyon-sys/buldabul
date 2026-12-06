import type {FavoriteRecord} from "../app/(shop)/components/FavoritesContext";
export const favoritesMock:FavoriteRecord[]=[
 {productId:101,addedAt:Date.now()-1000*60*35,savedPrice:59900,source:{type:"discover",videoId:1},notifyWhenInStock:false},
 {productId:102,addedAt:Date.now()-1000*60*90,savedPrice:169900,source:null,notifyWhenInStock:false},
 {productId:103,addedAt:Date.now()-1000*60*180,savedPrice:46900,source:null,notifyWhenInStock:false},
 {productId:104,addedAt:Date.now()-1000*60*300,savedPrice:79900,source:{type:"discover",videoId:4},notifyWhenInStock:false},
 {productId:105,addedAt:Date.now()-1000*60*500,savedPrice:149900,source:null,notifyWhenInStock:false},
 {productId:106,addedAt:Date.now()-1000*60*700,savedPrice:109900,source:null,notifyWhenInStock:false},
 {productId:107,addedAt:Date.now()-1000*60*900,savedPrice:79900,source:null,notifyWhenInStock:false},
 {productId:108,addedAt:Date.now()-1000*60*1200,savedPrice:129900,source:null,notifyWhenInStock:false}
];
export const followingMock=["elifmoda","mertstil","aysebeauty","denizhome","selinlife"];
export const freshVideoUser="elifmoda";
