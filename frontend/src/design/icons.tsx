/** Icon của bảy khung (Phosphor). Một nguồn duy nhất cho nút thanh chọn, danh sách chọn
 *  khung trên màn hẹp và tiêu đề panel — đổi icon một khung là sửa một dòng ở đây.
 *
 *  `ten` là tên Phosphor, ghi ra `data-icon` để test và người đọc DOM biết icon nào
 *  đang vẽ mà không phải so đường path. Mọi icon đều aria-hidden: tên truy cập của
 *  nút và tiêu đề vẫn là chữ như trước. */
import {
  ClipboardText, ClockCounterClockwise, ListChecks, ListMagnifyingGlass, SquaresFour,
  TreeStructure, Warehouse, type Icon, type IconWeight,
} from '@phosphor-icons/react'
import { useThietKe } from './context'
import { trongLuongIcon } from './designs'

export type KhungId = 'overview' | 'results' | 'history' | 'stock' | 'todo' | 'bom' | 'review'
export interface IconDef { Icon: Icon; ten: string }

export const ICON_KHUNG: Record<KhungId, IconDef> = {
  overview: { Icon: SquaresFour, ten: 'SquaresFour' },
  results: { Icon: ListMagnifyingGlass, ten: 'ListMagnifyingGlass' },
  history: { Icon: ClockCounterClockwise, ten: 'ClockCounterClockwise' },
  stock: { Icon: Warehouse, ten: 'Warehouse' },
  todo: { Icon: ListChecks, ten: 'ListChecks' },
  bom: { Icon: TreeStructure, ten: 'TreeStructure' },
  review: { Icon: ClipboardText, ten: 'ClipboardText' },
}

/** Một icon khung ở cỡ và nét cho trước (nút thanh chọn, dòng chọn khung). */
export function IconNut({ icon, size, w }: { icon?: IconDef; size: number; w: IconWeight }) {
  if (!icon) return null
  const { Icon: I, ten } = icon
  return <I size={size} weight={w} data-icon={ten} data-weight={w} aria-hidden="true" />
}

/** Icon đứng trước tiêu đề panel; nét theo thiết kế đang dùng (tiêu đề luôn là khung đang xem). */
export function IconKhung({ id }: { id: KhungId }) {
  const d = useThietKe()
  const { Icon: I, ten } = ICON_KHUNG[id]
  const w = trongLuongIcon(d.icon, true)
  return (
    <span className="panel__ic" data-icon={ten}>
      <I size={16} weight={w} data-weight={w} aria-hidden="true" />
    </span>
  )
}
