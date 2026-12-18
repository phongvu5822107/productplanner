import {useEffect,useRef,useState} from 'react';
import {CaiDat} from './components/CaiDat';
import {CapNhatZca} from './components/CapNhatZca';
import {DongBo} from './components/DongBo';
import {ChiTietHam} from './components/ChiTietHam';
import {DanhSachHam} from './components/DanhSachHam';
import {KetQua,type TrangThaiChay} from './components/KetQua';
import {KhungBaLop} from './components/KhungBaLop';
import {LopPhuHam} from './components/LopPhuHam';
import {OKetNoi} from './components/OKetNoi';
import {OSoLieu} from './components/OSoLieu';
import {OSuKienDaGhi} from './components/OSuKienDaGhi';
import {OTinTheoNgay} from './components/OTinTheoNgay';
import {SuKien} from './components/SuKien';
import {ThanhTren} from './components/ThanhTren';
import {usePoll} from './hooks/usePoll';
import {useThongKe} from './hooks/useThongKe';
import {sanSang} from '@chung/chuyen-app';
import {az} from './services/api';
import {dungThamSo,tachThamSo,type GiaTriTep} from './lib/thamSo';
import type {HanhDongKetNoi} from './lib/ketNoi';
import {docTenNhom} from './services/tenNhom';
import {docTrangThai,luuTrangThai,trangThaiRong,type TrangThai} from './services/trangThai';
import type {DanhMuc,Poll,SuKien as MotSuKien,TenNhom,TienTrinhDongBo,TrangThaiAz,TrangThaiNghe} from './services/types';

const moiIdGoi=()=>`g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;
/** Số sự kiện giữ trên giao diện (server giữ 2.000 cho poll, lưu đủ trong autozalo.db). */
const SU_KIEN_TOI_DA=500;

/** Nền sáng/tối theo `ui.theme` của Product Planner. */
export function apDungNen(nen:unknown){if(nen==='dark'||nen==='light')document.documentElement.dataset.theme=nen}

/** Dashboard AutoZalo (spec 2026-12-16): khung ba lớp; lưới bento gồm thanh trên, ô trái, ô Kết nối, ô phải, Sự kiện
 *  trực tiếp; bàn thử hàm ba cột (danh sách hàm · chi tiết và form · kết quả / nhật ký) nằm trong lớp phủ Hàm zca-js,
 *  luôn mount để giữ state và lời gọi đang chạy. Trạng thái giao diện giữ qua lần chuyển app. */
export default function App(){
 const [tt,setTt]=useState<TrangThai>(()=>docTrangThai()??trangThaiRong());
 const [dm,setDm]=useState<DanhMuc|null>(null);const [loiTai,setLoiTai]=useState('');
 const [chay,setChay]=useState<TrangThaiChay>({loai:'cho'});const [phienNhatKy,setPhienNhatKy]=useState(0);
 const [trangThai,setTrangThai]=useState<TrangThaiAz|null>(null);
 const [dangLam,setDangLam]=useState<'ket_noi'|'ngat'|null>(null);const [loiThanh,setLoiThanh]=useState('');
 const [suKien,setSuKien]=useState<MotSuKien[]>([]);const [caiDatMo,setCaiDatMo]=useState(false);
 const [capNhatMo,setCapNhatMo]=useState(false);const [dongBoMo,setDongBoMo]=useState(false);
 const [tienTrinh,setTienTrinh]=useState<TienTrinhDongBo|null>(null);
 const [hamMo,setHamMo]=useState(false);
 // đổi thì đọc lại thống kê (≤ 5 s): có tin nhắn mới qua poll, hay vừa đóng Cài đặt (có thể đã đổi Lưu sự kiện)
 const [doiTk,setDoiTk]=useState(0);const {tk,loi:loiTk}=useThongKe(doiTk);
 // Hiệu ứng chuyển app: sẵn sàng khi thống kê đầu tiên về (hoặc đọc lỗi).
 useEffect(()=>{if(tk||loiTk)sanSang()},[tk,loiTk]);
 const [tenNhom,setTenNhom]=useState<TenNhom>({});
 const [nen,setNen]=useState<'light'|'dark'>(()=>document.documentElement.dataset.theme==='dark'?'dark':'light');
 // đóng lớp phủ thì trả focus về nút Hàm zca-js sau khi vẽ lại (lúc đó thanh trên đã hết `inert`)
 const nutHam=useRef<HTMLButtonElement>(null);const traFocus=useRef(false);
 useEffect(()=>{if(!hamMo&&traFocus.current){traFocus.current=false;nutHam.current?.focus()}},[hamMo]);
 const since=useRef(0);const ngheCu=useRef<TrangThaiNghe|null>(null);const xanhCu=useRef<boolean|null>(null);
 // ô tệp: chỉ trong bộ nhớ (không vào sessionStorage cùng `tt`); đổi hàm hay xoá form thì bỏ
 const [tep,setTep]=useState<Record<string,GiaTriTep>>({});const [phienTep,setPhienTep]=useState(0);
 const boTep=()=>{setTep({});setPhienTep(n=>n+1)};
 useEffect(()=>{luuTrangThai(tt)},[tt]);
 const taiTrangThai=()=>az.trangThai().then(t=>{
  ngheCu.current=t.nghe;
  // ba chip vừa chuyển xanh: lỗi của lần bấm trước (vd. Kết nối lúc tab đang tải lại) không còn đúng
  const xanh=t.chrome&&t.tab&&t.dang_nhap&&t.nghe==='dang_nghe';
  if(xanh&&xanhCu.current===false)setLoiThanh('');
  xanhCu.current=xanh;
  setTrangThai(t);
 },()=>{/* poll sau sẽ thử lại */});
 const taiDanhMuc=()=>az.danhMuc().then(d=>{setDm(d);setLoiTai('')},(e:Error)=>setLoiTai(e.message));
 useEffect(()=>{
  void taiDanhMuc();void taiTrangThai();
  az.uiSettings().then(r=>{const n=r.values['ui.theme'];apDungNen(n);if(n==='dark'||n==='light')setNen(n);setTenNhom(docTenNhom(r.values))},()=>{});
 },[]);
 usePoll('autozalo_poll',data=>{
  const p=data as Poll;
  if(p.events.length)setSuKien(ds=>[...[...p.events].reverse(),...ds].slice(0,SU_KIEN_TOI_DA));
  if(p.events.some(e=>e.loai==='message'))setDoiTk(n=>n+1);
  since.current=p.next;
  setTienTrinh(p.dong_bo??null);
  if(p.trang_thai!==ngheCu.current){ngheCu.current=p.trang_thai;void taiTrangThai()}
 },()=>({since:since.current}));

 const ham=dm?.ham.find(h=>h.ten===tt.ham)??null;
 const dangChay=chay.loai==='dang_chay';
 const chayHam=async(xacNhan?:string)=>{
  if(!ham||dangChay)return;
  const {thamSo,loi}=dungThamSo(ham.tham_so?tachThamSo(ham.tham_so):[],tt.form,tep);
  if(loi){setChay({loai:'loi',ham:ham.ten,loi:new Error(loi),ms:0});return}
  const id=moiIdGoi();const tu=performance.now();
  setChay({loai:'dang_chay',ham:ham.ten,id});
  try{
   const r=await az.goi({ham:ham.ten,tham_so:thamSo,id_goi:id,...(xacNhan===undefined?{}:{xac_nhan:xacNhan})});
   setChay({loai:'xong',ham:ham.ten,ketQua:r.ket_qua,ms:Math.round(performance.now()-tu)});
  }catch(e){
   setChay({loai:'loi',ham:ham.ten,loi:e instanceof Error?e:new Error(String(e)),ms:Math.round(performance.now()-tu)});
  }finally{setPhienNhatKy(n=>n+1)}
 };
 const huy=()=>{if(chay.loai==='dang_chay')az.huy(chay.id).catch(()=>{/* lời gọi đã xong trước khi huỷ */})};
 /** Nút của ô Kết nối: một lời gọi mỗi lần; lỗi hiện dưới nút; xong thì đọc lại trạng thái. */
 const hanhDong=async(h:HanhDongKetNoi)=>{
  if(dangLam)return;
  setDangLam(h==='ngat'?'ngat':'ket_noi');setLoiThanh('');
  const viec={ket_noi:az.ketNoi,dang_nhap:az.dangNhap,bat_dau_nghe:az.batDauNghe,ngat:az.ngat}[h];
  try{await viec()}catch(e){setLoiThanh((e as Error).message)}finally{setDangLam(null);void taiTrangThai()}
 };

 const soFile=trangThai?.cap_nhat?.so_file??0;
 // map tên nhóm lưu ở ui_settings; server trả lại mọi setting đã chuẩn hoá (tên đã cắt khoảng trắng)
 const luuTenNhom=async(m:TenNhom)=>{const r=await az.uiSettingsSet({'ui.azTenNhom':m});setTenNhom('ui.azTenNhom' in r.values?docTenNhom(r.values):m)};
 const dongHam=()=>{traFocus.current=true;setHamMo(false)};
 /** Nút sáng/tối: đổi ngay, lưu `ui.theme` (dùng chung với Product Planner); lưu lỗi thì giữ nền vừa chọn cho phiên này. */
 const doiNen=()=>{const n=nen==='dark'?'light':'dark';apDungNen(n);setNen(n);az.uiSettingsSet({'ui.theme':n}).catch(()=>{})};

 return <KhungBaLop nen={nen} dungNen={hamMo}>
  <div className="bento" inert={hamMo}>
   <ThanhTren soFileLech={soFile} truocKhiDi={()=>luuTrangThai(tt)} onDongBo={()=>setDongBoMo(true)} onHam={()=>setHamMo(true)}
    onCaiDat={()=>setCaiDatMo(true)} nutHamRef={nutHam} nen={nen} onDoiNen={doiNen}/>
   <div className="o-trai"><OSoLieu tk={tk} loi={loiTk}/><OSuKienDaGhi tk={tk}/></div>
   <section className="o-ket-noi noi" aria-label="Kết nối" data-vfx-khoi="2">
    <OKetNoi tt={trangThai} dangLam={dangLam} loi={loiThanh} soDongSuKien={tk?.so_dong_su_kien??null} luuSuKien={tk?.luu_su_kien??null} onHanhDong={h=>void hanhDong(h)}/>
   </section>
   <div className="o-phai" data-vfx-khoi="3"><OTinTheoNgay tk={tk} tenNhom={tenNhom}/></div>
   {/* Sự kiện trực tiếp: dòng chảy liên tục, không chạy số (vùng tĩnh). */}
   <section className="o-su-kien noi" aria-label="Sự kiện trực tiếp" data-vfx-khoi="4" data-vfx-tinh="">
    <SuKien ds={suKien} loai={dm?.su_kien.map(s=>s.ten)??[]} uid={trangThai?.uid??null} an={tt.locSuKien}
     onAn={an=>setTt(t=>({...t,locSuKien:an}))} tenNhom={tenNhom}/>
   </section>
  </div>
  <LopPhuHam mo={hamMo} moc={trangThai?.moc??null} soFileLech={soFile} onDong={dongHam} onCapNhat={()=>setCapNhatMo(true)}>
   <aside className="col trai" aria-label="Danh sách hàm">
    {dm?<DanhSachHam ham={dm.ham} chon={tt.ham} onChon={ten=>{if(ten!==tt.ham)boTep();setTt(t=>t.ham===ten?t:{...t,ham:ten,form:{}})}}
      cuon={tt.cuon.ds??0} onCuon={y=>setTt(t=>({...t,cuon:{...t.cuon,ds:y}}))}/>
     :<div className={loiTai?'loi':'muted trong'} role={loiTai?'alert':undefined}>{loiTai||'Đang tải danh mục…'}</div>}
   </aside>
   <section className="giua">
    {ham?<ChiTietHam key={ham.ten} ham={ham} form={tt.form} onForm={form=>{if(!Object.keys(form).length)boTep();setTt(t=>({...t,form}))}}
      tep={tep} onTep={(ten,t)=>setTep(ds=>{const {[ten]:_bo,...con}=ds;return t===null?con:{...con,[ten]:t}})} phienTep={phienTep}
      dangChay={dangChay}
      onChay={x=>void chayHam(x)} onHuy={huy}/>
     :tt.ham&&!dm?<p className="muted">Đang tải {tt.ham}…</p>:<p className="muted">Chọn một hàm ở cột trái.</p>}
   </section>
   <aside className="col" aria-label="Kết quả"><KetQua chay={chay} phienNhatKy={phienNhatKy} tienTrinh={tienTrinh}/></aside>
  </LopPhuHam>
  {caiDatMo&&<CaiDat dm={dm} cong={trangThai?.cong} onDong={()=>{setCaiDatMo(false);setDoiTk(n=>n+1)}} onDoiKhoa={()=>void taiDanhMuc()}
   nhom={tk?.nhom??[]} tenNhom={tenNhom} dangNhap={!!trangThai?.tab&&!!trangThai.dang_nhap} onTenNhom={luuTenNhom}/>}
  {capNhatMo&&<CapNhatZca onDong={()=>setCapNhatMo(false)} onDaKiem={()=>void taiTrangThai()}/>}
  {dongBoMo&&<DongBo onDong={()=>setDongBoMo(false)}/>}
 </KhungBaLop>;
}
