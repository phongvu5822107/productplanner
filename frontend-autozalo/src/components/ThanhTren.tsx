import type {Ref} from 'react';
import {AppSwitch} from './AppSwitch';

/** Thanh trên của dashboard (spec 2026-12-16 mục 2): icon chuyển app, chữ "AutoZalo", dòng phụ; bên phải các nút Đồng
 *  bộ, Hàm zca-js (kèm số file zca-js lệch của lần kiểm gần nhất khi > 0), Cài đặt. */
export function ThanhTren({soFileLech,truocKhiDi,onDongBo,onHam,onCaiDat,nutHamRef}:{soFileLech:number;
 truocKhiDi:()=>void|Promise<void>;onDongBo:()=>void;onHam:()=>void;onCaiDat:()=>void;nutHamRef?:Ref<HTMLButtonElement>}){
 return <header className="thanh-tren noi">
  <AppSwitch hienTai="autozalo" truocKhiDi={truocKhiDi}/>
  <div className="ten-app"><b>AutoZalo</b><span>Ghi sự kiện Zalo · thống kê</span></div>
  <span className="sp"/>
  <button type="button" className="btn" onClick={onDongBo}>Đồng bộ</button>
  <button type="button" className="btn" ref={nutHamRef} onClick={onHam}
   title={soFileLech>0?`${soFileLech} file zca-js lệch so với mốc đã port`:undefined}>
   {soFileLech>0?`Hàm zca-js (${soFileLech})`:'Hàm zca-js'}</button>
  <button type="button" className="btn" onClick={onCaiDat}>Cài đặt</button>
 </header>;
}
