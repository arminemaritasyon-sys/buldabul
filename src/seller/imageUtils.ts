type DecodedImage={source:CanvasImageSource;width:number;height:number;cleanup:()=>void};
function decodeBlob(blob:Blob):Promise<DecodedImage>{
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(blob);
  const image=new Image();
  image.onload=()=>resolve({source:image,width:image.naturalWidth,height:image.naturalHeight,cleanup:()=>URL.revokeObjectURL(url)});
  image.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("IMAGE_DECODE_FAILED"))};
  image.src=url;
 });
}
async function canvasBlob(canvas:HTMLCanvasElement,quality:number):Promise<Blob>{
 const webp=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/webp",quality));
 if(webp&&webp.type==="image/webp")return webp;
 const jpeg=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
 if(jpeg&&jpeg.type==="image/jpeg")return jpeg;
 throw new Error("IMAGE_ENCODE_FAILED");
}
async function drawBlob(blob:Blob,maxSide:number,quality:number):Promise<{blob:Blob;width:number;height:number}>{
 let bitmap:ImageBitmap|undefined,decoded:DecodedImage|undefined;
 try{
  let source:CanvasImageSource|undefined,width=0,height=0;
  if(typeof createImageBitmap==="function"){
   try{bitmap=await createImageBitmap(blob);source=bitmap;width=bitmap.width;height=bitmap.height}catch{}
  }
  if(!width||!height){decoded=await decodeBlob(blob);source=decoded.source;width=decoded.width;height=decoded.height}
  if(!width||!height||!source)throw new Error("IMAGE_DECODE_FAILED");
  const scale=Math.min(1,maxSide/Math.max(width,height));
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
  const ctx=canvas.getContext("2d");if(!ctx)throw new Error("IMAGE_PROCESS_FAILED");
  ctx.drawImage(source,0,0,canvas.width,canvas.height);
  return{blob:await canvasBlob(canvas,quality),width:canvas.width,height:canvas.height};
 }finally{bitmap?.close();decoded?.cleanup()}
}
export async function processProductImage(file:File):Promise<{blob:Blob;w:number;h:number}>{
 if(!file||!file.size)throw new Error("IMAGE_INVALID");
 const result=await drawBlob(file,1600,0.82);
 return{blob:result.blob,w:result.width,h:result.height};
}
export async function createProductThumbnail(blob:Blob):Promise<Blob>{
 const result=await drawBlob(blob,480,0.74);
 return result.blob;
}
