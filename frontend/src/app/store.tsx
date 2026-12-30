/** State toàn cục: chỉ những thứ mọi màn hình đều cần.
 *
 *  Cố tình giữ nhỏ. Kết quả tìm kiếm, run đang chọn, zone đang chọn trong
 *  scene — tất cả là state của riêng feature. Đẩy chúng lên đây sẽ khiến mỗi
 *  lần gõ vào ô tìm kiếm render lại cả app, kể cả canvas 3D.
 */
import {
  createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState,
  type ReactNode,
} from 'react'
import { api, ApiError } from '@/services/api'
import { hasInitialSettings, load, onSettingsSaveError, save, seedSettings } from '@/services/storage'
import type { Facets, Meta, Overview, Status, Theme, TodoSummary } from '@/services/types'
import { DESIGNS, docThietKe, type DesignId } from '@/design/designs'
import { kichHoatThietKe, taiThietKe, thietKeKhoiDong } from '@/design/loader'
import { ThietKeCtx } from '@/design/context'
import { docMucLan, type MucLan } from '@/cockpit/lanChuot'

export interface Toast {
  id: number
  text: string
  tone: 'ok' | 'warn' | 'err' | 'info'
  detail?: string
  /** Nút hành động trong toast (vd. Hoàn tác). Bấm xong toast tự đóng. */
  action?: { label: string; run: () => void }
}

interface Ctx {
  theme: Theme
  setTheme: (t: Theme) => void
  /** Thiết kế đang dùng (đã tải xong file CSS của nó). */
  design: DesignId
  /** Tải file thiết kế rồi mới đổi; `false` khi tải lỗi hoặc đã có lần chọn mới hơn. */
  setDesign: (id: DesignId) => Promise<boolean>
  /** Mức tốc độ lăn chuột đổi khung, 1–5. */
  wheelSpeed: MucLan
  setWheelSpeed: (m: MucLan, o?: { flush?: boolean }) => void

  meta: Meta | null
  status: Status | null
  facets: Facets | null
  overview: Overview | null

  booting: boolean
  bootError: string | null
  retryBoot: () => void

  cloning: boolean
  cloneNow: () => Promise<void>
  picking: boolean
  pickSource: () => Promise<void>

  toasts: Toast[]
  pushToast: (t: Omit<Toast, 'id'>) => void
  dropToast: (id: number) => void

  /** Bộ đếm tăng sau mỗi lần clone; feature nào cần thì nghe để tự nạp lại. */
  dataVersion: number

  /** Khung Việc báo số liệu mới nhất vừa nạp được: nút Việc ở thanh đáy và ô trên
   *  Tổng quan đọc `overview.todo`, nên số đếm đổi ngay khi danh sách đổi — không
   *  thêm một lời gọi nào, không đợi lần clone sau. */
  setTodoSummary: (s: TodoSummary) => void
}

const AppCtx = createContext<Ctx | null>(null)

export function useApp(): Ctx {
  const c = useContext(AppCtx)
  if (!c) throw new Error('useApp phải nằm trong AppProvider')
  return c
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => load<Theme>('theme', 'light'))
  const [design, setDesignState] = useState<DesignId>(() => thietKeKhoiDong())
  const [wheelSpeed, setWheelSpeedState] = useState<MucLan>(() => docMucLan())

  const [meta, setMeta] = useState<Meta | null>(null)
  const [status, setStatus] = useState<Status | null>(null)
  const [facets, setFacets] = useState<Facets | null>(null)
  const [overview, setOverview] = useState<Overview | null>(null)

  const [booting, setBooting] = useState(true)
  const [bootError, setBootError] = useState<string | null>(null)
  const [bootNonce, setBootNonce] = useState(0)

  const [cloning, setCloning] = useState(false)
  const [picking, setPicking] = useState(false)
  const busy = useRef<'clone' | 'pick' | null>(null)
  const [dataVersion, setDataVersion] = useState(0)
  const [toasts, setToasts] = useState<Toast[]>([])
  const toastId = useRef(0)

  // -- theme lên thẻ <html> TRƯỚC khi vẽ, để CSS và JS cùng đọc một nguồn --------
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
  }, [theme])

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t)
    save('theme', t, { flush: true })
  }, [])

  // -- thiết kế: data-design lên <html> TRƯỚC khi vẽ, cùng lượt với hoạ tiết ------
  useLayoutEffect(() => { kichHoatThietKe(design) }, [design])

  const setWheelSpeed = useCallback((m: MucLan, o?: { flush?: boolean }) => {
    setWheelSpeedState(m)
    save('wheelSpeed', m, o)
  }, [])

  const pushToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = ++toastId.current
    setToasts((list) => [...list, { ...t, id }])
    // Có nút hành động thì để lâu hơn: người dùng cần kịp đọc và bấm.
    const ms = t.tone === 'err' ? 9000 : t.action ? 8000 : 4500
    setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), ms)
  }, [])

  const setTodoSummary = useCallback((s: TodoSummary) => {
    setOverview((o) => {
      if (!o) return o
      const t = o.todo
      // Số liệu y hệt thì giữ nguyên object: khỏi vẽ lại cả Tổng quan sau mỗi lần nạp.
      if (t && (Object.keys(s) as (keyof TodoSummary)[]).every((k) => t[k] === s[k])) return o
      return { ...o, todo: s }
    })
  }, [])

  const dropToast = useCallback((id: number) => {
    setToasts((list) => list.filter((x) => x.id !== id))
  }, [])

  // Chỉ lần chọn mới nhất được đổi thiết kế: bấm hai cái liền nhau mà cái đầu tải
  // xong sau thì nó không được đè lên lựa chọn sau.
  const luotChon = useRef(0)
  const setDesign = useCallback(async (id: DesignId) => {
    const luot = ++luotChon.current
    const ok = await taiThietKe(id)
    if (luot !== luotChon.current) return false
    if (!ok) {
      pushToast({ text: `Không tải được thiết kế ${DESIGNS[id].ten}`, tone: 'err' })
      return false
    }
    setDesignState(id)
    save('design', id, { flush: true })
    return true
  }, [pushToast])

  useEffect(() => {
    onSettingsSaveError((detail) =>
      pushToast({ text: 'Không lưu được setting', tone: 'warn', detail }))
    return () => onSettingsSaveError(null)
  }, [pushToast])

  // -- boot: bốn lời gọi song song ------------------------------------------
  useEffect(() => {
    let alive = true
    setBooting(true)
    setBootError(null)
    const boot = async () => {
      // Không có __ppSettings nghĩa là trang do Vite dev phục vụ, không phải
      // server của app — nạp setting qua API trước khi render. Bản chạy thật
      // không đi đường này.
      if (!hasInitialSettings()) {
        try {
          const { values } = await api.uiSettings()
          seedSettings(values)
          setThemeState(load<Theme>('theme', 'light'))
          setWheelSpeedState(docMucLan())
          const d = docThietKe()
          void taiThietKe(d).then((ok) => { if (ok && alive) setDesignState(d) })
        } catch {
          seedSettings({})
        }
      }
      return Promise.all([api.meta(), api.status(), api.facets(), api.overview()])
    }
    boot()
      .then(([m, s, f, o]) => {
        if (!alive) return
        setMeta(m); setStatus(s); setFacets(f); setOverview(o)
        setBooting(false)
      })
      .catch((e: unknown) => {
        if (!alive) return
        setBootError(e instanceof ApiError ? e.message : String(e))
        setBooting(false)
      })
    return () => { alive = false }
  }, [bootNonce])

  const retryBoot = useCallback(() => setBootNonce((n) => n + 1), [])

  // -- clone ----------------------------------------------------------------
  const cloneNow = useCallback(async () => {
    if (busy.current) return
    busy.current = 'clone'
    setCloning(true)
    try {
      const { run } = await api.cloneNow()
      const st = run.status

      if (st === 'OK') {
        pushToast({ text: 'Clone xong', tone: 'ok' })
      } else if (st === 'SKIPPED') {
        pushToast({ text: 'File Excel không đổi — không có gì để clone', tone: 'info' })
      } else if (st === 'NEEDS_REVIEW') {
        pushToast({
          text: 'Cấu trúc cột đã đổi — chưa ghi gì cả',
          tone: 'warn',
          detail: run.note ?? undefined,
        })
      } else {
        pushToast({ text: 'Clone lỗi', tone: 'err', detail: run.error ?? undefined })
      }

      const [s, f, o] = await Promise.all([
        api.status(), api.facets(), api.overview(),
      ])
      setStatus(s); setFacets(f); setOverview(o)
      setDataVersion((n) => n + 1)
    } catch (e: unknown) {
      pushToast({
        text: 'Không chạy được clone',
        tone: 'err',
        detail: e instanceof ApiError ? e.message : String(e),
      })
    } finally {
      // Nút phải sống lại kể cả khi clone hỏng — nếu không người dùng phải
      // tải lại trang mới thử được lần nữa.
      setCloning(false)
      busy.current = null
    }
  }, [pushToast])

  const pickSource = useCallback(async () => {
    if (busy.current) return
    busy.current = 'pick'
    setPicking(true)
    try {
      const result = await api.sourcePick()
      if (result.path === null) return
      if (result.ok === false) {
        pushToast({ text: result.error ?? 'Không đọc được file Excel', tone: 'warn' })
        return
      }
      await api.setSource(result.path)
      setMeta((current) => current ? { ...current, source_path: result.path! } : current)
      pushToast({ text: `Nguồn clone: ${result.path.split(/[\\/]/).pop()}`, tone: 'ok' })
    } catch (error: unknown) {
      pushToast({ text: error instanceof ApiError ? error.message : String(error), tone: 'warn' })
    } finally {
      setPicking(false)
      busy.current = null
    }
  }, [pushToast])

  const value = useMemo<Ctx>(() => ({
    theme, setTheme,
    design, setDesign, wheelSpeed, setWheelSpeed,
    meta, status, facets, overview,
    booting, bootError, retryBoot,
    cloning, cloneNow, picking, pickSource,
    toasts, pushToast, dropToast,
    dataVersion, setTodoSummary,
  }), [
    theme, setTheme, design, setDesign, wheelSpeed, setWheelSpeed, meta, status, facets, overview,
    booting, bootError, retryBoot, cloning, cloneNow, picking, pickSource,
    toasts, pushToast, dropToast, dataVersion, setTodoSummary,
  ])

  return (
    <AppCtx.Provider value={value}>
      <ThietKeCtx.Provider value={design}>{children}</ThietKeCtx.Provider>
    </AppCtx.Provider>
  )
}
