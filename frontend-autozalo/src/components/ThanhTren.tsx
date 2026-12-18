import type {Ref} from 'react';
import {AppSwitch} from './AppSwitch';

const MAT_TRANG=<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
 strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>;
const MAT_TROI=<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
 aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>;

/** Thanh trên của dashboard (spec 2026-12-16 mục 2): icon chuyển app, chữ "AutoZalo", dòng phụ; bên phải các nút Đồng
 *  bộ, Hàm zca-js (kèm số file zca-js lệch của lần kiểm gần nhất khi > 0), Cài đặt, và nút đổi nền sáng/tối (16/12, anh
 *  yêu cầu; lưu `ui.theme` dùng chung với Product Planner). */
export function ThanhTren({soFileLech,truocKhiDi,onDongBo,onHam,onCaiDat,nutHamRef,nen,onDoiNen}:{soFileLech:number;
 truocKhiDi:()=>void|Promise<void>;onDongBo:()=>void;onHam:()=>void;onCaiDat:()=>void;nutHamRef?:Ref<HTMLButtonElement>;
 nen:'light'|'dark';onDoiNen:()=>void}){
 return <header className="thanh-tren noi" data-vfx-khoi="0">
  <AppSwitch hienTai="autozalo" truocKhiDi={truocKhiDi}/>
  <div className="ten-app" data-vfx-khoi="5"><b>AutoZalo</b><span>Ghi sự kiện Zalo · thống kê</span></div>
  <span className="sp"/>
  <button type="button" className="btn" onClick={onDongBo}>Đồng bộ</button>
  <button type="button" className="btn" ref={nutHamRef} onClick={onHam}
   title={soFileLech>0?`${soFileLech} file zca-js lệch so với mốc đã port`:undefined}>
   {soFileLech>0?`Hàm zca-js (${soFileLech})`:'Hàm zca-js'}</button>
  <button type="button" className="btn" onClick={onCaiDat}>Cài đặt</button>
  <button type="button" className="btn nut-nen" onClick={onDoiNen} aria-label={nen==='dark'?'Chuyển sang nền sáng':'Chuyển sang nền tối'}
   title={nen==='dark'?'Nền sáng':'Nền tối'}>{nen==='dark'?MAT_TROI:MAT_TRANG}</button>
 </header>;
}
