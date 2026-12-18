import {useEffect,useId,useRef,useState,type MouseEvent} from 'react';
import {NGHE,nutKetNoi,type HanhDongKetNoi} from '../lib/ketNoi';
import type {TrangThaiAz} from '../services/types';

/** Ô Kết nối (spec 2026-12-16 mục 3): nút tròn trong vòng lõm, nhãn và hành động theo `nutKetNoi`. Đang nghe thì bấm
 *  mở hộp xác nhận nhỏ dưới nút (focus ở Huỷ, Esc = Huỷ) rồi mới ngắt (đóng tab Zalo). Có tab mà chưa nghe thì thêm hai
 *  nút chữ Mở tab Zalo / Ngắt. Dưới nút: ghi chú, lỗi của lần bấm gần nhất, ba dòng trạng thái (vùng `role="status"`),
 *  cảnh báo khi tắt lưu sự kiện. */
export function OKetNoi({tt,dangLam,loi,soDongSuKien,luuSuKien,onHanhDong}:{tt:TrangThaiAz|null;dangLam:'ket_noi'|'ngat'|null;
 loi:string;soDongSuKien:number|null;luuSuKien:boolean|null;onHanhDong:(h:HanhDongKetNoi)=>void}){
 const nut=nutKetNoi(tt,dangLam);
 const coTab=!!tt?.tab&&tt.nghe!=='dang_nghe';
 const coTheNgat=!dangLam&&(nut.dangNghe||coTab);
 const [hoiNgat,setHoiNgat]=useState(false);
 const moTu=useRef<HTMLButtonElement|null>(null);const huy=useRef<HTMLButtonElement>(null);const khoi=useRef<HTMLDivElement>(null);
 const idHoi=useId();
 useEffect(()=>{if(!coTheNgat)setHoiNgat(false)},[coTheNgat]);
 useEffect(()=>{
  if(!hoiNgat)return;
  huy.current?.focus();
  const ngoai=(e:PointerEvent)=>{if(e.target instanceof Node&&!khoi.current?.contains(e.target))setHoiNgat(false)};
  document.addEventListener('pointerdown',ngoai);return()=>document.removeEventListener('pointerdown',ngoai);
 },[hoiNgat]);
 const moHoi=(e:MouseEvent<HTMLButtonElement>)=>{moTu.current=e.currentTarget;setHoiNgat(true)};
 const dongHoi=()=>{setHoiNgat(false);moTu.current?.focus()};
 const bam=(e:MouseEvent<HTMLButtonElement>)=>{if(nut.hanhDong==='ngat')moHoi(e);else if(nut.hanhDong)onHanhDong(nut.hanhDong)};
 const ghiChu=nut.dangNghe?(soDongSuKien===null?'Đang ghi sự kiện vào autozalo.db'
  :`Đã ghi ${soDongSuKien.toLocaleString('vi-VN')} sự kiện vào autozalo.db`):nut.dongPhu;
 const tabDong=!!tt&&tt.chrome&&!tt.tab;
 return <>
  <div className="khoi-nut" ref={khoi}>
   <div className="vong-ket-noi">
    <button type="button" className={`nut-ket-noi${nut.dangNghe?' dang-nghe':''}`} disabled={!nut.hanhDong} onClick={bam} data-vfx-khoi="trong" data-vfx-tron=""
     aria-label={nut.dangNghe?'Đang nghe. Bấm để ngắt và đóng tab Zalo':undefined} title={nut.dangNghe?'Ngắt và đóng tab Zalo':undefined}
     aria-haspopup={nut.dangNghe?'dialog':undefined}>{nut.nhan}</button>
   </div>
   {hoiNgat&&coTheNgat&&<div className="hoi-ngat noi" role="alertdialog" aria-labelledby={idHoi}
    onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();dongHoi()}}}>
    <p id={idHoi}>Ngắt nghe và đóng tab Zalo?</p>
    <div className="nut-hoi">
     <button type="button" className="btn nguy" onClick={()=>{setHoiNgat(false);onHanhDong('ngat')}}>Ngắt</button>
     <button type="button" className="btn" ref={huy} onClick={dongHoi}>Huỷ</button>
    </div>
   </div>}
  </div>
  {ghiChu&&<p className="ghi-chu">{ghiChu}</p>}
  {loi&&<p className="loi-nho" role="alert">{loi}</p>}
  {coTab&&<div className="nut-phu">
   <button type="button" className="nut-chu" disabled={!!dangLam} onClick={()=>onHanhDong('dang_nhap')}>Mở tab Zalo</button>
   <button type="button" className="nut-chu" disabled={!!dangLam} onClick={moHoi}>Ngắt</button>
  </div>}
  <div className="tt-dong" role="status" aria-live="polite">
   {tt?<>
    <div><span className={`dot${tt.chrome?'':' chua'}`}/><span>Chrome (cổng {tt.cong})</span><b>{tt.chrome?'đã nối':'chưa nối'}</b></div>
    <div><span className={`dot${!tabDong&&tt.dang_nhap?'':' chua'}`}/><span>Đăng nhập Zalo</span>
     <b>{tabDong?'tab đóng':tt.dang_nhap?(tt.ten??`uid ${tt.uid??'?'}`):'chưa'}</b></div>
    <div><span className={`dot${tt.nghe==='dang_nghe'?'':' chua'}`}/><span>Nhận tin</span>
     <b>{tabDong&&tt.nghe==='chua_dang_nhap'?'tắt':NGHE[tt.nghe]}</b></div>
   </>:<p className="muted">Đang đọc trạng thái…</p>}
  </div>
  {luuSuKien===false&&<p className="canh-bao">Đang tắt lưu sự kiện — mở trong Cài đặt</p>}
 </>;
}
