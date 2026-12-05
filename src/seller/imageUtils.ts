export async function processProductImage(file:File):Promise<{blob:Blob;w:number;h:number}>{
 if(!file||!file.size)throw new Error("IMAGE_INVALID");
 // Format, file size and resolution are not upload blockers.
 let w=0,h=0;
 try{const bitmap=await createImageBitmap(file,{imageOrientation:"from-image"});w=bitmap.width;h=bitmap.height;bitmap.close()}catch{}
 return{blob:file,w,h};
}
