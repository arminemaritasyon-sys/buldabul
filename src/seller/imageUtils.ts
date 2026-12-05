import {PRODUCT_LIMITS as L} from "./productLimits";
type DecodedImage={source:CanvasImageSource;width:number;height:number;close:()=>void};
async function decodeImage(file:File):Promise<DecodedImage>{
 try{const bitmap=await createImageBitmap(file,{imageOrientation:"from-image"});return{source:bitmap,width:bitmap.width,height:bitmap.height,close:()=>bitmap.close()}}catch{}
 const url=URL.createObjectURL(file);
 try{const image=new Image();await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error("IMAGE_INVALID"));image.src=url});if(!image.naturalWidth||!image.naturalHeight)throw new Error("IMAGE_INVALID");return{source:image,width:image.naturalWidth,height:image.naturalHeight,close:()=>{}}}finally{URL.revokeObjectURL(url)}
}
export async function processProductImage(file:File):Promise<{blob:Blob;w:number;h:number}>{
 const ext=file.name.toLowerCase().split(".").pop()||"";
 const allowed=["image/jpeg","image/png","image/webp","image/heic","image/heif"].includes(file.type.toLowerCase())||["jpg","jpeg","png","webp","heic","heif"].includes(ext);
 if(!allowed||!file.size||file.size>L.IMAGE_MAX_BYTES)throw new Error("IMAGE_INVALID");
 const decoded=await decodeImage(file);
 try{
  const scale=Math.min(1,L.IMAGE_MAX_EDGE/Math.max(decoded.width,decoded.height));
  const w=Math.max(1,Math.round(decoded.width*scale)),h=Math.max(1,Math.round(decoded.height*scale));
  const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext("2d");if(!ctx)throw new Error("IMAGE_INVALID");
  ctx.drawImage(decoded.source,0,0,w,h);
  let quality:number=L.IMAGE_QUALITY,blob:Blob|null=null;
  for(let attempt=0;attempt<4;attempt++){
   blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
   if(blob&&blob.size<=L.IMAGE_MAX_OUTPUT_BYTES)break;
   quality=Math.max(.5,quality-.12);
  }
  if(!blob||blob.size>L.IMAGE_MAX_OUTPUT_BYTES)throw new Error("IMAGE_INVALID");
  return{blob,w,h};
 }finally{decoded.close()}
}
