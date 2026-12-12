import {gioNgay} from '../lib/gio';
import type {KetQuaBu,TrangThaiAz,TrangThaiNghe} from '../services/types';

const NGHE:Record<TrangThaiNghe,string>={tat:'tắt',mat_chrome:'mất Chrome',chua_dang_nhap:'chưa đăng nhập',
 thieu_khoa:'chờ tải lại tab Zalo',dang_nghe:'đang nghe',bi_da:'Zalo Web mở ở nơi khác'};

/** Lần bù tin lỡ gần nhất, như dòng khay: `Bù tin lỡ gần nhất <giờ>: tin 3, bày tỏ 1, trang 2, đủ` (thiếu / lỗi thay "đủ"). */
export const moTaBu=(b:KetQuaBu)=>`Bù tin lỡ gần nhất ${gioNgay(b.luc)}: tin ${b.tin}, bày tỏ ${b.bay_to}, trang ${b.trang}, ${
 b.loi?`lỗi: ${b.loi}`:b.thieu.length?`thiếu ${b.thieu.join(', ')}`:'đủ'}`;

/** Thanh trên: chip Chrome (cổng CDP), Zalo (tên / uid), Nhận tin (di chuột: lần bù tin lỡ gần nhất), mốc zca-js; nút Kết
 *  nối, Đăng nhập, Bắt đầu nhận tin (chỉ khi thiếu khoá: tải lại tab Zalo một lần để bắt khung khoá), Cập nhật zca-js (kèm
 *  số file lệch của lần kiểm gần nhất), Đồng bộ (dữ liệu syncMessages đã lưu), Cài đặt. */
export function ThanhTrangThai({tt,dangLam,loi,onKetNoi,onDangNhap,onBatDauNghe,onCapNhat,onDongBo,onCaiDat}:{tt:TrangThaiAz|null;dangLam:boolean;
 loi:string;onKetNoi:()=>void;onDangNhap:()=>void;onBatDauNghe:()=>void;onCapNhat:()=>void;onDongBo:()=>void;onCaiDat:()=>void}){
 // Chrome còn nối mà không còn tab Zalo (bị đóng): báo "Tab đóng" thay cho "chưa đăng nhập".
 const tabDong=!!tt&&tt.chrome&&!tt.tab;
 const soFile=tt?.cap_nhat?.so_file??0;
 return <>
  {tt&&<>
   <span className="chip"><span className={`dot${tt.chrome?'':' tat'}`}/>Chrome {tt.cong} · {tt.chrome?'đã nối':'chưa nối'}</span>
   <span className="chip"><span className={`dot${tt.dang_nhap?'':' tat'}`}/>Zalo · {tt.dang_nhap?(tt.ten??`uid ${tt.uid??'?'}`):tabDong?'Tab đóng':'Chưa đăng nhập'}</span>
   <span className="chip" title={tt.bu?moTaBu(tt.bu):undefined}><span className={`dot${tt.nghe==='dang_nghe'?'':' vang'}`}/>Nhận tin · {tabDong&&tt.nghe==='chua_dang_nhap'?'tab đóng':NGHE[tt.nghe]}</span>
   <span className="chip" title={`Mốc port zca-js: ${tt.moc.commit}`}>zca-js {tt.moc.phien_ban}</span>
  </>}
  <span className="sp"/>
  {loi&&<span className="loi-nho" role="alert">{loi}</span>}
  <button type="button" className="btn" disabled={dangLam} onClick={onKetNoi}>Kết nối</button>
  <button type="button" className="btn" disabled={dangLam} onClick={onDangNhap}>Đăng nhập</button>
  {tt?.nghe==='thieu_khoa'&&<button type="button" className="btn chinh" disabled={dangLam} onClick={onBatDauNghe}>Bắt đầu nhận tin (tải lại tab Zalo)</button>}
  <button type="button" className="btn" onClick={onCapNhat}>{soFile>0?`Cập nhật zca-js (${soFile})`:'Cập nhật zca-js'}</button>
  <button type="button" className="btn" onClick={onDongBo}>Đồng bộ</button>
  <button type="button" className="btn" onClick={onCaiDat}>Cài đặt</button>
 </>;
}
