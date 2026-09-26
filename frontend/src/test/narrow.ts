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
