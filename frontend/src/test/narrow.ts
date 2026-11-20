import { screen, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
/** Công tắc "màn hẹp" cho test: matchMedia giả trong setup.ts đọc cờ này. */
let narrow = false
const listeners = new Set<() => void>()

export function narrowNow() { return narrow }
export function onNarrow(f: () => void) { listeners.add(f) }
export function offNarrow(f: () => void) { listeners.delete(f) }

/** Bật/tắt màn hẹp và báo cho mọi `useNarrow()` đang nghe. */
export function setNarrow(v: boolean) {
  narrow = v
  listeners.forEach((f) => f())
}

// --- Màn hẹp: nút chọn khung (ChonKhung) thay cho dãy tab đáy ---
const NAV = 'Chuyển khung'
const thanh = () => within(screen.getByRole('navigation', { name: NAV }))

/** Nút mở danh sách khung — nút duy nhất trong thanh có aria-expanded. */
export function nutChonKhung(): HTMLElement {
  const nut = thanh().getAllByRole('button').find((b) => b.hasAttribute('aria-expanded'))
  if (!nut) throw new Error('không thấy nút chọn khung (màn hẹp?)')
  return nut
}

/** Các dòng của danh sách đang mở (mọi nút trong thanh trừ nút mở). */
export function mucChonKhung(): HTMLElement[] {
  const nut = nutChonKhung()
  return thanh().getAllByRole('button').filter((b) => b !== nut)
}

/** Mở danh sách (nếu chưa mở) rồi chọn khung có chữ khớp `ten`. */
export async function chonKhung(user: UserEvent, ten: RegExp) {
  const nut = nutChonKhung()
  if (nut.getAttribute('aria-expanded') !== 'true') await user.click(nut)
  const muc = mucChonKhung()
  const m = muc.find((b) => ten.test(b.textContent ?? ''))
  if (!m) throw new Error(`không có khung ${ten}: ${muc.map((b) => b.textContent).join(' · ')}`)
  await user.click(m)
}
