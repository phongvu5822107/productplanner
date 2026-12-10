import {useState} from 'react';
import type {Ham} from '../services/types';
import {NHAN_KHOA} from '../lib/danhMuc';
import {tachThamSo,type GiaTriTep} from '../lib/thamSo';
import {FormThamSo} from './FormThamSo';
import {NhanHam} from './DanhSachHam';

const CHROME:Record<string,string>={
 listen:'AutoZalo đọc khung WebSocket của tab chat.zalo.me qua CDP — xem Sự kiện trực tiếp.',
 login:'Đăng nhập ngay trong Chrome Automating: bấm Đăng nhập ở thanh trên.',
 loginQR:'Quét QR ngay trong Chrome Automating: bấm Đăng nhập ở thanh trên.',
};

/** Cột giữa: thông tin hàm (nhãn, nhóm, nguồn zca-js, endpoint), lý do khoá, form tham số, nút Chạy / Huỷ. Hàm nhóm
 *  Phá huỷ đã mở (`can_xac_nhan`) phải gõ đúng tên hàm mới chạy được. */
export function ChiTietHam({ham,form,onForm,tep,onTep,phienTep,dangChay,onChay,onHuy}:{ham:Ham;form:Record<string,string>;
 onForm:(f:Record<string,string>)=>void;tep:Record<string,GiaTriTep>;onTep:(ten:string,t:GiaTriTep|null)=>void;phienTep:number;
 dangChay:boolean;onChay:(xacNhan?:string)=>void;onHuy:()=>void}){
 const [xacNhan,setXacNhan]=useState('');
 const ds=ham.tham_so?tachThamSo(ham.tham_so):[];
 const hoiTen=ham.can_xac_nhan&&ham.trang_thai_ham==='chay';
 const duoc=ham.trang_thai_ham==='chay'&&(!hoiTen||xacNhan===ham.ten)&&!dangChay;
 return <>
  <div className="the">
   <div className="dau-ham"><h1 className="mono">{ham.ten}</h1><NhanHam ham={ham}/></div>
   <div>{ham.nhan}</div>
   <div className="muted">{ham.mo_ta||'(zca-js không có mô tả)'}</div>
   <div className="meta">
    <span>Nhóm</span><b>{ham.nhom}</b>
    <span>Nguồn zca-js</span><b className="mono">{ham.nguon} · blob {ham.blob.slice(0,7)}</b>
    <span>Endpoint</span><b className="mono">{ham.endpoint.length?ham.endpoint.map(e=><div key={e}>{e}</div>):'—'}</b>
    <span>HTTP</span><b>{ham.phuong_thuc.join('/')||'—'}{ham.ma_hoa_tham_so?' · tham số mã hoá AES':''}</b>
   </div>
   {ham.trang_thai_ham==='chrome'&&<div className="khoa chrome"><b>Chrome đảm nhiệm.</b> {CHROME[ham.ten]??''}</div>}
   {ham.trang_thai_ham==='khoa'&&<div className="khoa"><b>Đang khoá — {NHAN_KHOA[ham.khoa]??ham.khoa}.</b>{' '}
    {ham.khoa==='gui'?'Khoá cứng trong bản này.':'Mở trong Cài đặt → Khoá theo nhóm (gõ tên nhóm để xác nhận).'} Không gửi gì tới Zalo.</div>}
   {ham.trang_thai_ham==='chua_port'&&<div className="khoa chua-port"><b>Chưa port (P3).</b> Hàm có trong zca-js nhưng AutoZalo chưa làm; không gửi gì tới Zalo.</div>}
  </div>
  <div className="the">
   <h2>Tham số</h2>
   {ds.length?<FormThamSo ds={ds} giaTri={form} onDoi={onForm} khoa={ham.khoa} tep={tep} onTep={onTep} phienTep={phienTep}/>
    :<div className="muted">Không có tham số.</div>}
   {hoiTen&&<div className="xac-nhan">
    <label htmlFor="xac-nhan">Gõ đúng tên hàm "{ham.ten}" để chạy (nhóm Phá huỷ)</label>
    <input id="xac-nhan" className="mono" autoComplete="off" value={xacNhan} onChange={e=>setXacNhan(e.target.value)}/>
   </div>}
   <div className="nut">
    <button type="button" className="btn chinh" disabled={!duoc} onClick={()=>onChay(hoiTen?xacNhan:undefined)}>Chạy</button>
    {dangChay&&<button type="button" className="btn" onClick={onHuy}>Huỷ</button>}
    <button type="button" className="btn" disabled={dangChay} onClick={()=>onForm({})}>Xoá form</button>
   </div>
  </div>
 </>;
}
