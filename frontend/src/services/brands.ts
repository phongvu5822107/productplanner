/** Màu nhận diện hãng.
 *
 *  Trả về TÊN CSS custom property chứ không trả về mã màu. Component dùng nó
 *  qua `var(...)`, nên đổi nền là màu tự đổi theo và không cần bảng màu thứ
 *  hai cho bản sáng. Chép mã màu ra đây là tạo một nguồn sự thật thứ hai, và
 *  nó sẽ trôi khỏi tokens.css ngay lần chỉnh màu đầu tiên.
 */
const VARS: Record<string, string> = {
  tengen: '--b-tengen',
  megmeet: '--b-megmeet',
  shizuma: '--b-shizuma',
  haophuong: '--b-hao',
}

/** Bỏ dấu tiếng Việt và mọi ký tự không phải chữ số, để "Hao Phuong",
 *  "hao phuong" và "Hao-Phuong" cùng ra một khoá. */
function slug(brand: string): string {
  return brand
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase()
}

export function brandVar(brand: string | null | undefined): string {
  return VARS[slug(brand ?? '')] ?? '--b-other'
}
