/** Kiểu dữ liệu của các route `autozalo_*` (xem rust/src/autozalo/api.rs). Số nguyên > 2^53 server đã đổi thành chuỗi. */
export type TrangThaiNghe='tat'|'mat_chrome'|'chua_dang_nhap'|'thieu_khoa'|'dang_nghe'|'bi_da'|'dang_ket_noi'|'can_kich_hoat';
export type Moc={commit:string;phien_ban:string};
export type TrangThaiAz={chrome:boolean;tab:boolean;dang_nhap:boolean;nghe:TrangThaiNghe;chu:string;uid:string|null;ten:string|null;cong:number;moc:Moc;
 cap_nhat?:TomTatCapNhat|null};
export type TrangThaiHam='chay'|'chua_port'|'khoa'|'chrome';
export type Ham={ten:string;nhan:string;nhom:string;khoa:string;mo_ta:string;tham_so:string;endpoint:string[];phuong_thuc:string[];
 ma_hoa_tham_so:boolean;nguon:string;blob:string;trang_thai_ham:TrangThaiHam;ly_do_khoa:string|null;can_xac_nhan:boolean};
export type MoTaSuKien={ten:string;du_lieu:string};
export type DanhMuc={ham:Ham[];su_kien:MoTaSuKien[];moc:Moc};
export type KetQuaGoi={ok:true;ket_qua:unknown};
export type YeuCauGoi={ham:string;tham_so:Record<string,unknown>;xac_nhan?:string;id_goi?:string};
export type SuKien={so?:number;id?:number;loai:string;luc:number;thread_id:string|null;thread_type:string|null;tu_uid:string|null;
 tom_tat:string|null;du_lieu:unknown};
/** Tên nhóm (bảng trong Cài đặt), lưu ở `ui_settings` khoá `ui.azTenNhom`: groupID → tên và lúc lấy (ms). */
export type TenNhom=Record<string,{ten:string;luc:number}>;
/** Thống kê tin nhận cho dashboard (route `autozalo_thong_ke`): chỉ tin nhận, theo giờ gửi, ngày theo giờ máy. */
export type ThongKe={hom_nay:{ngay:string;so_tin:number};tong:{so_tin:number;tu_ngay:string|null;hoi_thoai_ca_nhan:number;hoi_thoai_nhom:number};
 theo_ngay:{ngay:string;so_tin:number}[];nhom:{thread_id:string;so_tin:number}[];su_kien:{loai:string;so:number}[];so_dong_su_kien:number;
 db:{kich_thuoc:number|null;ghi_gan_nhat:number|null};luu_su_kien:boolean};
export type Poll={events:SuKien[];next:number;trang_thai:TrangThaiNghe;dong_bo?:TienTrinhDongBo|null};
/** Tiến trình `syncMessages` đang chạy (route `autozalo_poll`). */
export type TienTrinhDongBo=
 |{loai:'dien_thoai';trang_thai:number|null;chu:string}
 |{loai:'hoi_thoai';tong:number}
 |{loai:'tin';hoi_thoai:number;tong_hoi_thoai:number;tin:number};
/** Dữ liệu đồng bộ từ điện thoại lưu trong autozalo.db (route `autozalo_dong_bo_list`, `autozalo_dong_bo_tin`). */
export type LanDongBo={id:number;bat_dau:number|null;ket_thuc:number|null;tu_ms:number|null;trang_thai:'xong'|'loi'|'huy'|null;
 so_hoi_thoai:number|null;so_tin:number|null;loi:unknown};
export type HoiThoaiDongBo={partition:string;thread_id:string|null;thread_type:'user'|'group'|null;last_ts:number|null;
 last_msg_id:string|null;last_cli_msg_id:string|null;responded_by_me:boolean|null;lan_dong_bo:number|null;so_tin:number};
export type TinDongBo={partition:string;khoa:string;msg_id:string|null;cli_msg_id:string|null;uid_from:string|null;ts:number|null;
 msg_type:number|null;status:number|null;content:string|null;meta:unknown;lan_dong_bo:number|null};
export type DanhSachDongBo={lan:LanDongBo[];hoi_thoai:HoiThoaiDongBo[]};
export type TrangTinDongBo={items:TinDongBo[];con:boolean};
export type DongNhatKy={id:number;luc:number;ham:string;ket_qua:'ok'|'loi'|'khoa'|'gioi_han';ma_loi:number|null;thoi_gian_ms:number|null;
 tham_so_rut_gon:string|null};
export type NhomKhoaCaiDat={ma:string;nhan:string};
export type CaiDat={mo_khoa:Record<string,boolean>;nhom_khoa:NhomKhoaCaiDat[];gioi_han:{moi_giay:number;don_toi_da:number;tra_sdt_moi_gio:number};
 chrome:{shortcut:string|null};luu_su_kien:boolean};
/** Kiểm cập nhật zca-js (P4): một file nguồn lệch mốc và phần Rust cần port lại. */
export type FileLech={duong:string;trang_thai:'đổi'|'mới'|'xoá';anh_huong:string;uu_tien:boolean};
export type CommitMoi={sha:string;luc:string;tieu_de:string};
/** Kết quả một lần kiểm (route `autozalo_cap_nhat_kiem`, `moi_nhat` của lịch sử; lịch sử có thêm `gio`). */
export type KetQuaCapNhat={moc:string;moc_phien_ban:string;head:string;head_luc:string;head_tieu_de:string;npm:string|null;
 khong_doi:boolean;commit:CommitMoi[];tong_commit:number;file:FileLech[];cay_cat_bot:boolean;so_sanh:string;gio?:string};
/** Lần kiểm gần nhất; `moc`, `head`, `so_file`, `npm`, `ngay_ok` là của lần thành công gần nhất. */
export type LanKiemCapNhat={luc:number;gio:string;tu_dong:boolean;ok:boolean;loi:string|null;ngay_ok:string|null;moc:string|null;
 head:string|null;so_file:number;npm:string|null};
export type DongLichSuCapNhat={luc:number;gio:string|null;head:string|null;head_luc:string|null;npm:string|null;so_file:number};
export type LichSuCapNhat={moc:Moc;lan_kiem:LanKiemCapNhat|null;moi_nhat:KetQuaCapNhat|null;cac_lan:DongLichSuCapNhat[]};
/** `cap_nhat` của trạng thái: tóm tắt lần kiểm gần nhất (`so_file` = 0 khi lần đó so với mốc khác). */
export type TomTatCapNhat={luc:number;gio:string;ok:boolean;tu_dong:boolean;loi:string|null;head:string|null;so_file:number};
