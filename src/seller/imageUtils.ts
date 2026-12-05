export async function processProductImage(file:File):Promise<{blob:Blob;w:number;h:number}>{
 if(!file||!file.size)throw new Error("IMAGE_INVALID");
 try{
  const bitmap=await createImageBitmap(file,{imageOrientation:"from-image"});
  const w=bitmap.width,h=bitmap.height,max=1800,scale=Math.min(1,max/Math.max(w,h));
  if(scale===1&&file.size<900_000){bitmap.close();return{blob:file,w,h}}
  const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
  const ctx=canvas.getContext("2d");if(!ctx){bitmap.close();return{blob:file,w,h}}
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/webp",0.84));
  return{blob:blob&&blob.size<file.size?blob:file,w:canvas.width,h:canvas.height};
 }catch{return{blob:file,w:0,h:0}}
}
