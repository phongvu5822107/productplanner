/** Chữ ký tham số zca-js trong danh mục (vd. `userId: string | string[], avatarSize: AvatarSize = AvatarSize.Small`) →
 *  danh sách tham số; loại ô nhập theo kiểu; giá trị các ô → tham số gửi `autozalo_goi` (ô trống = không gửi, server
 *  dùng mặc định của zca-js). */
export type ThamSo={ten:string;tuyChon:boolean;kieu:string;macDinh:string};
/** Tệp đã đọc ở ô chọn tệp, gửi server dạng `{ten, mime, base64}` (R3). Không lưu vào sessionStorage. */
export type TepDoc={ten:string;mime:string;base64:string};
/** Ô tệp: tệp đã đọc, hoặc chuỗi lỗi (vd. quá dung lượng) để chặn lời gọi. */
export type GiaTriTep=TepDoc|string;
export type LoaiO='chon_bool'|'chon_thread'|'so'|'chu'|'tep'|'json';

/** Vị trí các dấu `phan_cach` ở cấp ngoài cùng (bỏ qua trong `<>()[]{}` và mũi tên `=>`). */
function viTriNgoai(s:string,phanCach:string):number[]{
 const ra:number[]=[];let sau=0;
 for(let i=0;i<s.length;i++){
  const c=s[i]!;
  if(c==='='&&s[i+1]==='>'){i++;continue}
  if('<([{'.includes(c))sau++;else if('>)]}'.includes(c))sau--;else if(c===phanCach&&sau===0)ra.push(i);
 }
 return ra;
}

/** Tách ở dấu phẩy cấp ngoài cùng; có `?` hoặc `= …` là tuỳ chọn. */
export function tachThamSo(sig:string):ThamSo[]{
 const cat=[-1,...viTriNgoai(sig,','),sig.length];
 return cat.slice(1).map((j,k)=>sig.slice(cat[k]!+1,j).trim()).filter(Boolean).map(motThamSo);
}

function motThamSo(p:string):ThamSo{
 const m=/^([A-Za-z_$][\w$]*)(\??)\s*(?::\s*([\s\S]*))?$/.exec(p);
 if(!m)return {ten:p,tuyChon:false,kieu:'',macDinh:''};
 const sau=m[3]??'';const bang=viTriNgoai(sau,'=')[0];
 const [kieu,macDinh]=bang===undefined?[sau.trim(),'']:[sau.slice(0,bang).trim(),sau.slice(bang+1).trim()];
 return {ten:m[1]!,tuyChon:m[2]==='?'||macDinh!=='',kieu,macDinh};
}

/** `boolean` → chọn; có `ThreadType` → chọn User/Group; nguồn file → chọn file; `number` → ô số; `string` hoặc
 *  `string | string[]` → ô chữ; còn lại → ô JSON. */
export function loaiO(kieu:string):LoaiO{
 const k=kieu.trim();
 if(k==='boolean')return 'chon_bool';
 if(/\bThreadType\b/.test(k))return 'chon_thread';
 if(/AttachmentSource|filePath|Buffer/.test(k))return 'tep';
 if(k==='number')return 'so';
 if(k===''||/^string(\s*\|\s*string\[\])?$/.test(k))return 'chu';
 return 'json';
}

/** `ThreadType` của zca-js. */
const THREAD:Record<string,number>={User:0,Group:1};

/** Giá trị các ô → tham số gửi server; lỗi đầu tiên (số sai, JSON hỏng, tệp lỗi) thì `loi` khác null. Ô tệp lấy từ
 *  `tep` (không nằm trong `form`). */
export function dungThamSo(ds:ThamSo[],form:Record<string,string>,tep:Record<string,GiaTriTep>={}):{thamSo:Record<string,unknown>;loi:string|null}{
 const thamSo:Record<string,unknown>={};
 const json=(p:ThamSo,chuoi:string)=>{try{thamSo[p.ten]=JSON.parse(chuoi);return null}catch{return `JSON của ${p.ten} hỏng`}};
 for(const p of ds){
  if(loaiO(p.kieu)==='tep'){
   const t=tep[p.ten];
   if(typeof t==='string')return {thamSo,loi:t};
   if(t)thamSo[p.ten]=t;
   continue;
  }
  const chuoi=(form[p.ten]??'').trim();
  if(chuoi==='')continue;
  let loi:string|null=null;
  switch(loaiO(p.kieu)){
   case 'chon_bool':thamSo[p.ten]=chuoi==='true';break;
   case 'chon_thread':thamSo[p.ten]=THREAD[chuoi]??Number(chuoi);break;
   case 'so':{const n=Number(chuoi);if(Number.isFinite(n))thamSo[p.ten]=n;else loi=`${p.ten} phải là số`;break}
   case 'chu':if(p.kieu.includes('[]')&&chuoi.startsWith('['))loi=json(p,chuoi);else thamSo[p.ten]=chuoi;break;
   case 'json':loi=json(p,chuoi);break;
  }
  if(loi)return {thamSo,loi};
 }
 return {thamSo,loi:null};
}
