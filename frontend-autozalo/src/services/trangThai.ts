/** Trạng thái giao diện AutoZalo giữ qua lần chuyển app (sessionStorage): hàm đang chọn, ô nhập, lọc sự kiện, vị trí
 *  cuộn. Ô nhập nhạy cảm (`TRUONG_NHAY_CAM`: số điện thoại, nội dung tin) không bao giờ được lưu. */
export interface TrangThai {v:1;ham:string|null;form:Record<string,string>;locSuKien:string[];cuon:Record<string,number>}
export const KHOA='autozalo.trangThai';
export const TRUONG_NHAY_CAM:readonly string[]=['phoneNumber','phoneNumbers','msg','message'];
export function trangThaiRong():TrangThai{return {v:1,ham:null,form:{},locSuKien:[],cuon:{}}}
export function laTaiMay(){return ['127.0.0.1','localhost'].includes(window.location.hostname)}
function boNhayCam(form:Record<string,string>):Record<string,string>{
 return Object.fromEntries(Object.entries(form).filter(([k])=>!TRUONG_NHAY_CAM.includes(k)));
}
export function luuTrangThai(t:TrangThai){
 try{sessionStorage.setItem(KHOA,JSON.stringify({...t,form:boNhayCam(t.form)}))}catch{/* bộ nhớ trình duyệt bị tắt/đầy */}
}
const laDoiTuong=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
/** Trạng thái đã lưu; hỏng hay sai kiểu → null (bắt đầu trống, không làm vỡ app). */
export function docTrangThai():TrangThai|null{
 try{
  const t:unknown=JSON.parse(sessionStorage.getItem(KHOA)??'null');
  if(!laDoiTuong(t)||t.v!==1||!(t.ham===null||typeof t.ham==='string'))return null;
  const {form,locSuKien,cuon}=t;
  if(!laDoiTuong(form)||!Object.values(form).every(v=>typeof v==='string'))return null;
  if(!Array.isArray(locSuKien)||!locSuKien.every(v=>typeof v==='string'))return null;
  if(!laDoiTuong(cuon)||!Object.values(cuon).every(v=>typeof v==='number'&&Number.isFinite(v)))return null;
  return {v:1,ham:t.ham,form:boNhayCam(form as Record<string,string>),locSuKien,cuon:cuon as Record<string,number>};
 }catch{return null}
}
export function capNhatTrangThai(p:Partial<TrangThai>){luuTrangThai({...trangThaiRong(),...docTrangThai(),...p,v:1})}
