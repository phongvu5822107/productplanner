import {useEffect,useState} from 'react';
import {AppSwitch} from './components/AppSwitch';
import {docTrangThai,luuTrangThai,trangThaiRong,type TrangThai} from './services/trangThai';

/** Khung AutoZalo như trang mẫu: thanh trên (chuyển app, trạng thái), ba cột (danh sách hàm · chi tiết và form ·
 *  kết quả / nhật ký), sự kiện trực tiếp ở dưới. Trạng thái giao diện giữ qua lần chuyển app. */
export default function App(){
 const [tt]=useState<TrangThai>(()=>docTrangThai()??trangThaiRong());
 useEffect(()=>{luuTrangThai(tt)},[tt]);
 return <div className="khung">
  <header className="top"><AppSwitch hienTai="autozalo" truocKhiDi={()=>luuTrangThai(tt)}/><span className="sp"/></header>
  <div className="main">
   <aside className="col trai" aria-label="Danh sách hàm"/>
   <section className="giua">{tt.ham?<h1>{tt.ham}</h1>:<p className="muted">Chọn một hàm ở cột trái.</p>}</section>
   <aside className="col" aria-label="Kết quả"/>
  </div>
  <section className="duoi" aria-label="Sự kiện trực tiếp"/>
 </div>;
}
