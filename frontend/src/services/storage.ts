/** Setting giao diện: đọc đồng bộ từ bộ nhớ, ghi lên server.
 *
 *  Server nhúng setting hiện có vào index.html (`window.__ppSettings`) trước
 *  khi module này chạy, nên `load()` đồng bộ như đọc localStorage — không có
 *  bước chờ, không nháy nền sáng một nhịp với người dùng Sumi.
 *
 *  Ghi đi hai đường: `flush` gửi ngay (thả chuột, đổi theme); mặc định gom
 *  250ms (đang kéo thanh trượt). Một lần gửi mang cả những khoá đang chờ.
 *  Các lần gửi xếp hàng: lần sau chỉ đi khi lần trước xong, không thì một
 *  request cũ chậm tới server sau và ghi đè giá trị mới.
 *
 *  Không dùng localStorage: nó gắn với origin gồm cả cổng, và đó là lý do
 *  setting từng "tự reset" mỗi khi server lên cổng khác.
 */
import { api, ApiError } from './api'

declare global {
  interface Window { __ppSettings?: Record<string, unknown> }
}

const NS = 'ui.'
export const SETTINGS_DEBOUNCE_MS = 250

const mem = new Map<string, unknown>()
const pending = new Map<string, unknown>()
let timer: number | undefined
let initial = false
let onError: ((msg: string) => void) | null = null
let reported = false
/** Lần gửi đang bay (đã kèm cả hàng chờ phía sau), null khi rảnh. Rảnh thì
 *  gửi ngay trong cùng nhịp — không đẩy sang microtask. */
let inflight: Promise<unknown> | null = null

export function seedSettings(values: Record<string, unknown> | null): void {
  mem.clear()
  pending.clear()
  window.clearTimeout(timer)
  timer = undefined
  reported = false
  inflight = null
  initial = values !== null
  for (const [k, v] of Object.entries(values ?? {})) mem.set(k, v)
}

export function hasInitialSettings(): boolean {
  return initial
}

export function onSettingsSaveError(fn: ((msg: string) => void) | null): void {
  onError = fn
}

export function load<T>(key: string, fallback: T): T {
  const v = mem.get(NS + key)
  return v === undefined || v === null ? fallback : (v as T)
}

export function save(key: string, value: unknown, opts?: { flush?: boolean }): void {
  const full = NS + key
  if (value === null || value === undefined) mem.delete(full)
  else mem.set(full, value)
  pending.set(full, value ?? null)
  if (opts?.flush) { flushSettings(); return }
  window.clearTimeout(timer)
  timer = window.setTimeout(flushSettings, SETTINGS_DEBOUNCE_MS)
}

export function flushSettings(): void {
  window.clearTimeout(timer)
  timer = undefined
  if (pending.size === 0) return
  const values = Object.fromEntries(pending)
  pending.clear()
  const send = () => api.uiSettingsSet(values).catch((e: unknown) => {
    // Báo một lần mỗi phiên; giá trị trong `mem` vẫn giữ để giao diện đúng
    // tới khi đóng — mất setting lần sau đỡ tệ hơn giao diện nhảy ngược.
    if (reported) return
    reported = true
    onError?.(e instanceof ApiError ? e.message : String(e))
  })
  // `send` không bao giờ reject (đã catch), nên hàng không bị đứt giữa chừng.
  const p: Promise<unknown> = inflight ? inflight.then(send) : send()
  inflight = p
  void p.then(() => { if (inflight === p) inflight = null })
}

seedSettings(window.__ppSettings ?? null)
