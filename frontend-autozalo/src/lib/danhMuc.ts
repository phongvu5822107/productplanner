import type {Ham} from '../services/types';
/** Nhãn nhóm khoá (mã như `NhomKhoa::ma()` của server). */
export const NHAN_KHOA:Record<string,string>={doc:'Đọc',gui:'Gửi tin/file',rieng:'Ghi riêng tư',cong_khai:'Ghi công khai',
 pha_huy:'Phá huỷ',phien:'Phiên',nang_cao:'Nâng cao',chrome:'Chrome đảm nhiệm'};
/** Thứ tự 9 nhóm chức năng như trang mẫu. */
export const NHOM_THU_TU:readonly string[]=['Tin nhắn','Hội thoại','Nhóm & cộng đồng','Bình chọn · Ghi chú · Nhắc hẹn','Bạn bè & liên hệ',
 'Hồ sơ & tài khoản','Kinh doanh','Sticker & GIF','Phiên & nâng cao'];
/** `173 hàm · 70 chạy được · 0 chưa port · 100 khoá · 3 Chrome đảm nhiệm` — số lấy từ `trang_thai_ham`. */
export function dongTong(ds:Ham[]):string{
 const dem=(t:Ham['trang_thai_ham'])=>ds.filter(h=>h.trang_thai_ham===t).length;
 return `${ds.length} hàm · ${dem('chay')} chạy được · ${dem('chua_port')} chưa port · ${dem('khoa')} khoá · ${dem('chrome')} Chrome đảm nhiệm`;
}
