import type { RunStatus } from './types'

interface Info { label: string; tone: 'ok' | 'warn' | 'err' | 'info' | 'muted' }

const MAP: Record<RunStatus, Info> = {
  OK: { label: 'Xong', tone: 'ok' },
  SKIPPED: { label: 'Không đổi', tone: 'muted' },
  NEEDS_REVIEW: { label: 'Cần xem lại', tone: 'warn' },
  FAILED: { label: 'Lỗi', tone: 'err' },
  RUNNING: { label: 'Đang chạy', tone: 'info' },
}

export function runInfo(status: string): Info {
  return MAP[status as RunStatus] ?? { label: status, tone: 'muted' }
}

const CHANGE_LABEL: Record<string, string> = {
  MODEL_ADDED: 'Thêm',
  MODEL_REMOVED: 'Xoá',
  VALUE: 'Đổi giá trị',
  PARAM: 'Tham số',
}

export function changeLabel(kind: string): string {
  return CHANGE_LABEL[kind] ?? kind
}

export function changeTone(kind: string): 'ok' | 'warn' | 'err' | 'info' | 'muted' {
  if (kind === 'MODEL_ADDED') return 'ok'
  if (kind === 'MODEL_REMOVED') return 'err'
  if (kind === 'PARAM') return 'info'
  // VALUE là sự kiện thường ngày (một ô theo dõi đổi giá trị) — không phải
  // cảnh báo, nên không dùng tone 'warn'.
  return 'muted'
}

/** Tóm tắt một lần chạy: "3 mới · 47 sửa · 1 mất · 92 sự kiện · 12 tồn kho". */
export function runSummary(r: {
  rows_new: number; rows_changed: number; rows_gone: number
  rows_returned: number; cells_changed: number; stock_changed?: number
}): string {
  const parts: string[] = []
  if (r.rows_new) parts.push(`${r.rows_new} mới`)
  if (r.rows_changed) parts.push(`${r.rows_changed} sửa`)
  if (r.rows_gone) parts.push(`${r.rows_gone} mất`)
  if (r.rows_returned) parts.push(`${r.rows_returned} quay lại`)
  if (r.cells_changed) parts.push(`${r.cells_changed} sự kiện`)
  if (r.stock_changed) parts.push(`${r.stock_changed} tồn kho`)
  return parts.join(' · ') || 'không có thay đổi'
}
