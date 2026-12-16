import type {TrangThaiAz,TrangThaiNghe} from '../services/types';

const NGHE:Record<TrangThaiNghe,string>={tat:'tắt',mat_chrome:'mất Chrome',chua_dang_nhap:'chưa đăng nhập',
 thieu_khoa:'chờ tải lại tab Zalo',dang_nghe:'đang nghe',bi_da:'Zalo Web mở ở nơi khác',dang_ket_noi:'đang kết nối Zalo Web',
 can_kich_hoat:'cần kích hoạt'};

/** Ô Kết nối tạm (Task 10 thay bằng OKetNoi): chip Chrome (cổng CDP), Zalo (tên / uid), Nhận tin; nút Kết nối, Đăng
 *  nhập, Bắt đầu nhận tin (chỉ khi thiếu khoá: tải lại tab Zalo một lần để bắt khung khoá). Mốc zca-js và nút Cập nhật
 *  zca-js ở lớp phủ Hàm zca-js; Đồng bộ, Cài đặt ở thanh trên. */
export function ThanhTrangThai({tt,dangLam,loi,onKetNoi,onDangNhap,onBatDauNghe}:{tt:TrangThaiAz|null;dangLam:boolean;
 loi:string;onKetNoi:()=>void;onDangNhap:()=>void;onBatDauNghe:()=>void}){
 // Chrome còn nối mà không còn tab Zalo (bị đóng): báo "Tab đóng" thay cho "chưa đăng nhập".
 const tabDong=!!tt&&tt.chrome&&!tt.tab;
 return <>
  {tt&&<>
   <span className="chip"><span className={`dot${tt.chrome?'':' tat'}`}/>Chrome {tt.cong} · {tt.chrome?'đã nối':'chưa nối'}</span>
   <span className="chip"><span className={`dot${tt.dang_nhap?'':' tat'}`}/>Zalo · {tt.dang_nhap?(tt.ten??`uid ${tt.uid??'?'}`):tabDong?'Tab đóng':'Chưa đăng nhập'}</span>
   <span className="chip" title={tt.nghe==='can_kich_hoat'?'Zalo Web đang chờ bấm "Kích hoạt" trong tab Zalo (nút Đăng nhập đưa tab lên trước)':undefined}>
    <span className={`dot${tt.nghe==='dang_nghe'?'':' vang'}`}/>Nhận tin · {tabDong&&tt.nghe==='chua_dang_nhap'?'tab đóng':NGHE[tt.nghe]}</span>
  </>}
  <span className="sp"/>
  {loi&&<span className="loi-nho" role="alert">{loi}</span>}
  <button type="button" className="btn" disabled={dangLam} onClick={onKetNoi}>Kết nối</button>
  <button type="button" className="btn" disabled={dangLam} onClick={onDangNhap}>Đăng nhập</button>
  {tt?.nghe==='thieu_khoa'&&<button type="button" className="btn chinh" disabled={dangLam} onClick={onBatDauNghe}>Bắt đầu nhận tin (tải lại tab Zalo)</button>}
 </>;
}
