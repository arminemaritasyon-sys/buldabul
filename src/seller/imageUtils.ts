export async function processProductImage(file:File):Promise<{blob:Blob;w:number;h:number}>{
 if(!file||!file.size)throw new Error("IMAGE_INVALID");
 let bitmap:ImageBitmap|undefined;
 try{
  bitmap=await createImageBitmap(file,{imageOrientation:"from-image"});
  const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));
  canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const ctx=canvas.getContext("2d");
  if(!ctx)throw new Error("IMAGE_PROCESS_FAILED");
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/webp",0.82));
  if(!blob||blob.type!=="image/webp")throw new Error("WEBP_UNSUPPORTED");
  return{blob,w:canvas.width,h:canvas.height};
 }catch(e){throw e instanceof Error?e:new Error("IMAGE_PROCESS_FAILED")}
 finally{bitmap?.close()}
}
