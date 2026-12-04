import{products}from"@/data/mock";
export const ProductRepo={
 all:()=>products,
 bySlug:(slug:string)=>products.find(p=>p.slug===slug),
 byId:(id:string)=>products.find(p=>p.id===id),
 bySeller:(id:string)=>products.filter(p=>p.sellerId===id),
 search:(q:string)=>{const n=(s:string)=>s.toLocaleLowerCase("tr-TR").replace(/[ıİ]/g,"i").replace(/[ğĞ]/g,"g").replace(/[üÜ]/g,"u").replace(/[şŞ]/g,"s").replace(/[öÖ]/g,"o").replace(/[çÇ]/g,"c");return products.filter(p=>n(p.title+" "+p.merchantName).includes(n(q)));},
 bySource:(source:string)=>products.filter(p=>p.source===source)
};
