function imageFromFile(file:File):Promise<{source:CanvasImageSource;width:number;height:number;cleanup:()=>void}>{
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(file);
  const image=new Image();
  image.onload=()=>resolve({source:image,width:image.naturalWidth,height:image.naturalHeight,cleanup:()=>URL.revokeObjectURL(url)});
  image.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("IMAGE_DECODE_FAILED"))};
  image.src=url;
 });
}
export async function processProductImage(file:File):Promise<{blob:Blob;w:number;h:number}>{
 if(!file||!file.size)throw new Error("IMAGE_INVALID");
 let bitmap:ImageBitmap|undefined;
 let fallback:{source:CanvasImageSource;width:number;height:number;cleanup:()=>void}|undefined;
 try{
  let source:CanvasImageSource,w=0,h=0;
  try{
   bitmap=await createImageBitmap(file,{imageOrientation:"from-image"});
   source=bitmap;w=bitmap.width;h=bitmap.height;
  }catch{
   // iPhone photo library may provide HEIC/HEIF files that createImageBitmap cannot decode.
   // Fall back to the browser's native image decoder before giving up.
   fallback=await imageFromFile(file);
   source=fallback.source;w=fallback.width;h=fallback.height;
  }
  if(!w||!h)throw new Error("IMAGE_DECODE_FAILED");
  const scale=Math.min(1,1600/Math.max(w,h));
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(w*scale));
  canvas.height=Math.max(1,Math.round(h*scale));
  const ctx=canvas.getContext("2d");
  if(!ctx)throw new Error("IMAGE_PROCESS_FAILED");
  ctx.drawImage(source,0,0,canvas.width,canvas.height);
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/webp",0.82));
  if(!blob||blob.type!=="image/webp")throw new Error("IMAGE_PROCESS_FAILED");
  return{blob,w:canvas.width,h:canvas.height};
 }finally{
  bitmap?.close();
  fallback?.cleanup();
 }
}
