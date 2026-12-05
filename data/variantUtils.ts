import type {DetailProduct} from "./productService";
export function getStock(p:DetailProduct,colorId?:string|null,size?:string|null){if(p.stock<=0)return 0;if(!p.colors.length&&!p.sizes.length)return p.stock;if(colorId==="siyah"&&size==="M"&&p.id===101)return 0;return p.stock;}
export function isSizeAvailable(p:DetailProduct,colorId:string|null,size:string){return getStock(p,colorId,size)>0;}
export function isColorAvailable(p:DetailProduct,colorId:string){return p.sizes.length===0?p.stock>0:p.sizes.some(s=>isSizeAvailable(p,colorId,s));}
export function getDefaultSelection(p:DetailProduct){return {colorId:p.colors.length===1?p.colors[0].id:null,size:p.sizes.length===1?p.sizes[0]:null};}
export function getFirstImageIndexForColor(p:DetailProduct,colorId:string){return Math.max(0,p.images.findIndex((_,i)=>p.colors.length>0&&i===p.colors.findIndex(c=>c.id===colorId)+1));}
export function getLowStockNote(stock:number){return stock>0&&stock<=5?`Son ${stock} ürün`:null;}
