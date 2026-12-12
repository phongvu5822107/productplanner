/** Giờ và ngày (giờ máy) của một mốc ms, như `09:30 05/11/2026`. */
export const gioNgay=(ms:number|null|undefined)=>{
 if(ms===null||ms===undefined)return '?';
 const d=new Date(ms);const hai=(n:number)=>String(n).padStart(2,'0');
 return `${hai(d.getHours())}:${hai(d.getMinutes())} ${hai(d.getDate())}/${hai(d.getMonth()+1)}/${d.getFullYear()}`;
};
