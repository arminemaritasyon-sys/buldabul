export const ACCOUNT_TEST_EMAIL="test@buldabul.com";
export const accountMock={
 orders:{hazirlaniyor:1,kargoda:2,teslim:0,iade:0},
 coupons:2,pendingReviews:3,
 addresses:[
 {id:"mock-home",baslik:"Ev" as const,adSoyad:"Elif Yılmaz",telefon:"05320000000",il:"İzmir",ilce:"Bornova",mahalle:"Kazımdirik",acikAdres:"Kazımdirik Mahallesi, 123. Sokak No: 8 Daire: 4",varsayilan:true,createdAt:2},
 {id:"mock-work",baslik:"İş" as const,adSoyad:"Elif Yılmaz",telefon:"05320000000",il:"İzmir",ilce:"Konak",mahalle:"Alsancak",acikAdres:"Alsancak Mahallesi, Cumhuriyet Bulvarı No: 24",varsayilan:false,createdAt:1}
 ]
};
export function accountStats(user:{email?:string}|null){return user?.email?.toLowerCase()===ACCOUNT_TEST_EMAIL?accountMock:{orders:{hazirlaniyor:0,kargoda:0,teslim:0,iade:0},coupons:1,pendingReviews:0,addresses:[]}}
