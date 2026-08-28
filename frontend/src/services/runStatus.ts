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
  NEW_SKU: 'SKU mới',
  CELL_UPDATE: 'Sửa ô',
  GONE: 'Rời khỏi Excel',
  RETURNED: 'Quay lại',
}

export function changeLabel(kind: string): string {
  return CHANGE_LABEL[kind] ?? kind
}

export function changeTone(kind: string): 'ok' | 'warn' | 'err' | 'info' {
  if (kind === 'NEW_SKU') return 'ok'
  if (kind === 'GONE') return 'err'
  if (kind === 'RETURNED') return 'info'
  return 'warn'
}

/** Tóm tắt một lần chạy: "3 mới · 47 sửa · 1 mất · 92 ô đổi". */
export function runSummary(r: {
  rows_new: number; rows_changed: number; rows_gone: number
  rows_returned: number; cells_changed: number
}): string {
  const parts: string[] = []
  if (r.rows_new) parts.push(`${r.rows_new} mới`)
  if (r.rows_changed) parts.push(`${r.rows_changed} sửa`)
  if (r.rows_gone) parts.push(`${r.rows_gone} mất`)
  if (r.rows_returned) parts.push(`${r.rows_returned} quay lại`)
  if (r.cells_changed) parts.push(`${r.cells_changed} ô đổi`)
  return parts.join(' · ') || 'không có thay đổi'
}
