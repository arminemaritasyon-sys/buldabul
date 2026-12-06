export const normalizePhone=(v:string)=>v.replace(/\D/g,"").replace(/^0/,"").slice(0,10);
export const maskPhone=(v:string)=>{const n=normalizePhone(v);return [n.slice(0,3),n.slice(3,6),n.slice(6,8),n.slice(8,10)].filter(Boolean).join(" ");};
export const validPhone=(v:string)=>/^5\d{9}$/.test(normalizePhone(v));
export const validEmail=(v:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
export const validPassword=(v:string)=>v.length>=8&&/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(v)&&/\d/.test(v);
export const passwordStrength=(v:string)=>{let n=0;if(v.length>=8)n++;if(/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(v)&&/\d/.test(v))n++;if(v.length>=12&&/[A-ZÇĞİÖŞÜ]/.test(v)&&/[^A-Za-z0-9]/.test(v))n++;return n;};

export const validName=(v:string)=>v.trim().length>=2&&/^[\\p{L}][\\p{L} '\\-]*$/u.test(v.trim());
export const validAddress=(v:string)=>v.trim().length>=10&&v.trim().length<=250;
export const validBirthDate=(v:string)=>{if(!v)return true;const d=new Date(v+"T00:00:00");return !Number.isNaN(d.getTime())&&d>=new Date("1920-01-01")&&d<=new Date();};
