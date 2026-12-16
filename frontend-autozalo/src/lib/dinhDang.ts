/** Định dạng hiển thị của dashboard (số, dung lượng, ngày giờ theo giờ máy). */
const motSo={minimumFractionDigits:1,maximumFractionDigits:1};
/** Số kiểu Việt Nam: 12345 → "12.345". */
export const soVi=(n:number)=>n.toLocaleString('vi-VN');
/** Dung lượng một chữ số thập phân: dưới 1 MB tính KB, còn lại MB (1 MB = 1.048.576 byte): 3244032 → "3,1 MB". */
export const kichThuoc=(byte:number)=>byte>=1048576?`${(byte/1048576).toLocaleString('vi-VN',motSo)} MB`
 :`${(byte/1024).toLocaleString('vi-VN',motSo)} KB`;
/** Ngày `YYYY-MM-DD` → "DD/MM". */
export const ngayNgan=(ngay:string)=>`${ngay.slice(8,10)}/${ngay.slice(5,7)}`;
/** Mốc ms → "HH:MM DD/MM" theo giờ máy. */
export const gioPhutNgay=(ms:number)=>{
 const d=new Date(ms);const hai=(n:number)=>String(n).padStart(2,'0');
 return `${hai(d.getHours())}:${hai(d.getMinutes())} ${hai(d.getDate())}/${hai(d.getMonth()+1)}`;
};
