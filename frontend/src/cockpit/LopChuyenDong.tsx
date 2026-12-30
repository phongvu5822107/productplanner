/** Lớp chuyển động quanh mép panel ĐANG XEM (spec 2026-11-21, bảng "Chuyển động").
 *
 *  Drum chỉ vẽ lớp này trong mặt trước và chỉ khi trống 3D (màn hẹp không có), nên mỗi
 *  lúc có nhiều nhất một bản chạy — sáu mặt bên đứng yên. Lớp nằm cạnh .panel trong
 *  .face (không nằm trong panel: .panel cắt tràn, quầng sáng cần loang ra ngoài mép).
 *
 *  - canh-hoa-troi (Kính hoa): viền tĩnh mờ + 4 cánh hoa chạy quanh mép.
 *  - sao-troi (Lam tinh): như canh-hoa-troi, bốn ngôi sao nhấp nháy thay cho cánh hoa.
 *  - vet-sang (Hoàng hôn, Ánh trăng, Tinh vân): vệt sáng chạy quanh mép, kèm quầng làm mờ.
 *  - co-khi (Vàng kim): không thêm gì — bánh răng trong hoạ tiết quay (file thiết kế bật).
 *  - null (Cơ bản): không có. */
import type { ChuyenDong } from '@/design/designs'
import './chuyendong.css'

export function LopChuyenDong({ kieu }: { kieu: ChuyenDong | null }) {
  switch (kieu) {
    case 'canh-hoa-troi':
    case 'sao-troi':
      return (
        <>
          <span className="cd cd--vien" aria-hidden="true" />
          <span className={kieu === 'sao-troi' ? 'cd-canh cd-canh--sao' : 'cd-canh'} aria-hidden="true"><i /><i /><i /><i /></span>
        </>
      )
    case 'vet-sang':
      return (
        <>
          <span className="cd-quang" aria-hidden="true"><span className="cd cd--vet" aria-hidden="true"><i /></span></span>
          <span className="cd cd--vet" aria-hidden="true"><i /></span>
        </>
      )
    default:
      return null
  }
}
