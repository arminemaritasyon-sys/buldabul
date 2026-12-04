import {S3Client,PutObjectCommand} from "@aws-sdk/client-s3";
import {getSignedUrl} from "@aws-sdk/s3-request-presigner";
const bucket="buldabul-media";
function client(){return new S3Client({region:process.env.AWS_REGION||"us-east-1",endpoint:process.env.AWS_ENDPOINT_URL_S3,forcePathStyle:true,credentials:{accessKeyId:process.env.AWS_ACCESS_KEY_ID||"",secretAccessKey:process.env.AWS_SECRET_ACCESS_KEY||""}});}
export async function createMediaUpload(key:string,contentType:string){
 if(!process.env.AWS_ACCESS_KEY_ID||!process.env.AWS_SECRET_ACCESS_KEY||!process.env.AWS_ENDPOINT_URL_S3)throw new Error("Medya depolama yapılandırılmamış.");
 const command=new PutObjectCommand({Bucket:bucket,Key:key,ContentType:contentType,CacheControl:"public, max-age=31536000, immutable"});
 const uploadUrl=await getSignedUrl(client(),command,{expiresIn:900});
 const publicUrl=process.env.AWS_ENDPOINT_URL_S3!.replace(/\/$/,"")+"/"+bucket+"/"+key.split("/").map(encodeURIComponent).join("/");
 return {uploadUrl,publicUrl,headers:{"Content-Type":contentType}};
}
