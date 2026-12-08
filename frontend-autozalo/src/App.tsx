import {useEffect,useState} from 'react';
import {AppSwitch} from './components/AppSwitch';
import {ChiTietHam} from './components/ChiTietHam';
import {DanhSachHam} from './components/DanhSachHam';
import {KetQua,type TrangThaiChay} from './components/KetQua';
import {az} from './services/api';
import {dungThamSo,tachThamSo} from './lib/thamSo';
import {docTrangThai,luuTrangThai,trangThaiRong,type TrangThai} from './services/trangThai';
import type {DanhMuc} from './services/types';

const moiIdGoi=()=>`g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;

/** Khung AutoZalo như trang mẫu: thanh trên (chuyển app, trạng thái), ba cột (danh sách hàm · chi tiết và form ·
 *  kết quả / nhật ký), sự kiện trực tiếp ở dưới. Trạng thái giao diện giữ qua lần chuyển app. */
export default function App(){
 const [tt,setTt]=useState<TrangThai>(()=>docTrangThai()??trangThaiRong());
 const [dm,setDm]=useState<DanhMuc|null>(null);const [loiTai,setLoiTai]=useState('');
 const [chay,setChay]=useState<TrangThaiChay>({loai:'cho'});const [phienNhatKy,setPhienNhatKy]=useState(0);
 useEffect(()=>{luuTrangThai(tt)},[tt]);
 useEffect(()=>{az.danhMuc().then(setDm,(e:Error)=>setLoiTai(e.message))},[]);
 const ham=dm?.ham.find(h=>h.ten===tt.ham)??null;
 const dangChay=chay.loai==='dang_chay';

 const chayHam=async(xacNhan?:string)=>{
  if(!ham||dangChay)return;
  const {thamSo,loi}=dungThamSo(ham.tham_so?tachThamSo(ham.tham_so):[],tt.form);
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

 return <div className="khung">
  <header className="top"><AppSwitch hienTai="autozalo" truocKhiDi={()=>luuTrangThai(tt)}/><span className="sp"/></header>
  <div className="main">
   <aside className="col trai" aria-label="Danh sách hàm">
    {dm?<DanhSachHam ham={dm.ham} chon={tt.ham} onChon={ten=>setTt(t=>t.ham===ten?t:{...t,ham:ten,form:{}})}
      cuon={tt.cuon.ds??0} onCuon={y=>setTt(t=>({...t,cuon:{...t.cuon,ds:y}}))}/>
     :<div className={loiTai?'loi':'muted trong'} role={loiTai?'alert':undefined}>{loiTai||'Đang tải danh mục…'}</div>}
   </aside>
   <section className="giua">
    {ham?<ChiTietHam key={ham.ten} ham={ham} form={tt.form} onForm={form=>setTt(t=>({...t,form}))} dangChay={dangChay}
      onChay={x=>void chayHam(x)} onHuy={huy}/>
     :tt.ham&&!dm?<p className="muted">Đang tải {tt.ham}…</p>:<p className="muted">Chọn một hàm ở cột trái.</p>}
   </section>
   <aside className="col" aria-label="Kết quả"><KetQua chay={chay} phienNhatKy={phienNhatKy}/></aside>
  </div>
  <section className="duoi" aria-label="Sự kiện trực tiếp"/>
 </div>;
}
