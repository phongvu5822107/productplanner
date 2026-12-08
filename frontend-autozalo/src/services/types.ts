/** Kiểu dữ liệu của các route `autozalo_*` (xem rust/src/autozalo/api.rs). Số nguyên > 2^53 server đã đổi thành chuỗi. */
export type TrangThaiNghe='tat'|'mat_chrome'|'chua_dang_nhap'|'thieu_khoa'|'dang_nghe'|'bi_da';
export type Moc={commit:string;phien_ban:string};
export type TrangThaiAz={chrome:boolean;tab:boolean;dang_nhap:boolean;nghe:TrangThaiNghe;chu:string;uid:string|null;ten:string|null;cong:number;moc:Moc};
export type TrangThaiHam='chay'|'chua_port'|'khoa'|'chrome';
export type Ham={ten:string;nhan:string;nhom:string;khoa:string;mo_ta:string;tham_so:string;endpoint:string[];phuong_thuc:string[];
 ma_hoa_tham_so:boolean;nguon:string;blob:string;trang_thai_ham:TrangThaiHam;ly_do_khoa:string|null;can_xac_nhan:boolean};
export type MoTaSuKien={ten:string;du_lieu:string};
export type DanhMuc={ham:Ham[];su_kien:MoTaSuKien[];moc:Moc};
export type KetQuaGoi={ok:true;ket_qua:unknown};
export type YeuCauGoi={ham:string;tham_so:Record<string,unknown>;xac_nhan?:string;id_goi?:string};
export type SuKien={so?:number;id?:number;loai:string;luc:number;thread_id:string|null;thread_type:string|null;tu_uid:string|null;
 tom_tat:string|null;du_lieu:unknown};
export type Poll={events:SuKien[];next:number;trang_thai:TrangThaiNghe};
export type DongNhatKy={id:number;luc:number;ham:string;ket_qua:'ok'|'loi'|'khoa'|'gioi_han';ma_loi:number|null;thoi_gian_ms:number|null;
 tham_so_rut_gon:string|null};
export type NhomKhoaCaiDat={ma:string;nhan:string;mo_duoc:boolean};
export type CaiDat={mo_khoa:Record<string,boolean>;nhom_khoa:NhomKhoaCaiDat[];gioi_han:{moi_giay:number;don_toi_da:number;tra_sdt_moi_gio:number};
 chrome:{shortcut:string|null};luu_su_kien:boolean};
