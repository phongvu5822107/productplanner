/** Khung BOM (mặt thứ 6, chỉ trên máy tính): bốc mã từ BOM của khách bằng luật,
 *  Claude chấm các dòng chưa chắc, kết quả ra Excel trong outputs/.
 *
 *  Chưa mở khung thì không gọi gì: lần đầu khung `active` mới kiểm Claude, nạp
 *  bài học, lịch sử và hỏi trạng thái (nối lại lần đang chạy dở). Đang chạy thì
 *  hỏi tiến độ mỗi giây, chỉ khi khung đang mở. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useApp } from '@/app/store'
import { Pill } from '@/components/Bits'
import { api, ApiError } from '@/services/api'
import { load, save } from '@/services/storage'
import type { BomCheck, BomEffort, BomLesson, BomModel, BomRun as Lan, BomStatus } from '@/services/types'
import { BomInput, type BomVao } from './BomInput'
import { BomRun, DANG_CHAY } from './BomRun'
import { BomBaiHoc, BomPending } from './BomLessons'
import { BomHistory } from './BomHistory'
import './bom.css'
import { Panel } from '@/components/Panel'
import { IconKhung } from '@/design/icons'

export const BOM_POLL_MS = 1000
/** Sau khi mở cửa sổ `claude auth login`: tự Kiểm tra lại mỗi `pollMs` tới khi
 *  đăng nhập xong, tối đa `toiDaMs`. Đối tượng (không phải hằng) để test chỉnh. */
export const DANG_NHAP = { pollMs: 4000, toiDaMs: 180_000 }
const XONG = ['xong', 'loi', 'huy']

const loiChu = (e: unknown) => (e instanceof ApiError ? e.message : String(e))

const NHAN_CLAUDE: Record<BomCheck['trang_thai'], string> = {
  san_sang: 'Claude sẵn sàng', chua_cai: 'Chưa có Claude Code',
  ban_cu: 'Claude Code cũ', chua_dang_nhap: 'Claude chưa đăng nhập',
}

export function BomPanel({ active }: { active: boolean }) {
  const { pushToast } = useApp()
  const [model, setModel] = useState<BomModel>(() => load<BomModel>('bomModel', 'sonnet'))
  const [effort, setEffort] = useState<BomEffort>(() => load<BomEffort>('bomEffort', 'medium'))
  const [claude, setClaude] = useState<boolean>(() => load<boolean>('bomClaude', true))
  const [check, setCheck] = useState<BomCheck | null>(null)
  const [dangKiem, setDangKiem] = useState(false)
  /** Đã mở cửa sổ đăng nhập lúc nào (ms) — đang chờ người dùng đăng nhập. */
  const [choDangNhap, setChoDangNhap] = useState<number | null>(null)
  const [loiDangNhap, setLoiDangNhap] = useState<string | null>(null)
  const [st, setSt] = useState<BomStatus | null>(null)
  const [startErr, setStartErr] = useState<string | null>(null)
  const [lessons, setLessons] = useState<BomLesson[]>([])
  const [history, setHistory] = useState<Lan[]>([])
  const [ben, setBen] = useState<'lich_su' | 'da_duyet'>('lich_su')
  const daMo = useRef(false)
  /** Đang theo một lần chạy: thấy nó kết thúc thì nạp lại lịch sử + bài học. */
  const theoDoi = useRef(false)

  const kiemTra = useCallback(async () => {
    setDangKiem(true)
    try { setCheck(await api.bomCheck()) }
    catch (e) { setCheck({ trang_thai: 'chua_cai', phien_ban: null, chi_tiet: loiChu(e) }) }
    finally { setDangKiem(false) }
  }, [])

  const taiBaiHoc = useCallback(async () => {
    try { setLessons((await api.bomLessons()).items) }
    catch (e) { pushToast({ tone: 'err', text: loiChu(e) }) }
  }, [pushToast])

  const taiLichSu = useCallback(async () => {
    try { setHistory((await api.bomHistory()).items) }
    catch (e) { pushToast({ tone: 'err', text: loiChu(e) }) }
  }, [pushToast])

  const hoi = useCallback(async () => {
    let s: BomStatus
    try { s = await api.bomStatus() } catch { return }
    setSt(s)
    if (DANG_CHAY.includes(s.buoc)) theoDoi.current = true
    else if (theoDoi.current && XONG.includes(s.buoc)) {
      theoDoi.current = false
      void taiLichSu()
      void taiBaiHoc()
    }
  }, [taiLichSu, taiBaiHoc])

  useEffect(() => {
    if (!active || daMo.current) return
    daMo.current = true
    if (claude) void kiemTra()
    void taiBaiHoc()
    void taiLichSu()
    void hoi()
  }, [active, claude, kiemTra, taiBaiHoc, taiLichSu, hoi])

  const dangNhap = useCallback(async () => {
    setLoiDangNhap(null)
    try {
      await api.bomClaudeLogin()
      setChoDangNhap(Date.now())
    } catch (e) { setLoiDangNhap(loiChu(e)) }
  }, [])

  // Chờ đăng nhập: tự Kiểm tra lại tới khi sẵn sàng hoặc hết giờ. Hết giờ thì
  // thôi — nút Kiểm tra vẫn bấm tay được.
  const daSan = check?.trang_thai === 'san_sang'
  useEffect(() => {
    if (choDangNhap === null) return
    if (daSan) { setChoDangNhap(null); return }
    let dangHoi = false
    const t = window.setInterval(() => {
      if (Date.now() - choDangNhap > DANG_NHAP.toiDaMs) { setChoDangNhap(null); return }
      // Lần trước chưa xong thì bỏ nhịp này: bom_check chạy `claude` hai lần,
      // có thể mất vài giây — gọi chồng là dồn tiến trình claude trên máy.
      if (dangHoi) return
      dangHoi = true
      void kiemTra().finally(() => { dangHoi = false })
    }, DANG_NHAP.pollMs)
    return () => window.clearInterval(t)
  }, [choDangNhap, daSan, kiemTra])

  const doiClaude = useCallback((on: boolean) => {
    setClaude(on)
    save('bomClaude', on, { flush: true })
    if (on && !check) void kiemTra()
  }, [check, kiemTra])

  const chay = st !== null && DANG_CHAY.includes(st.buoc)
  useEffect(() => {
    if (!active || !chay) return
    const t = window.setInterval(() => { void hoi() }, BOM_POLL_MS)
    return () => window.clearInterval(t)
  }, [active, chay, hoi])

  const batDau = useCallback(async (v: BomVao) => {
    setStartErr(null)
    try {
      await api.bomStart({ ...v, model, effort, dung_claude: claude })
    } catch (e) {
      setStartErr(loiChu(e))
      return
    }
    theoDoi.current = true
    setSt({ run_id: null, buoc: 'doc', chi_tiet: 'Đang đọc đầu vào', giay: 0, ket_qua: null, loi: null })
    await hoi()
  }, [model, effort, claude, hoi])

  const huy = useCallback(async () => {
    try { await api.bomCancel() } catch (e) { pushToast({ tone: 'err', text: loiChu(e) }) }
    await hoi()
  }, [hoi, pushToast])

  const mo = useCallback(async (file: string, kieu: 'file' | 'thu_muc') => {
    try { await api.bomOpen(file, kieu) } catch (e) { pushToast({ tone: 'err', text: loiChu(e) }) }
  }, [pushToast])

  const thay = (b: BomLesson) => setLessons((ls) => ls.map((x) => (x.id === b.id ? { ...x, ...b } : x)))
  const quyet = useCallback(async (id: number, duyet: boolean) => {
    try { thay(await api.bomLessonDecide(id, duyet)) } catch (e) { pushToast({ tone: 'err', text: loiChu(e) }) }
  }, [pushToast])
  const batTat = useCallback(async (id: number, bat: boolean) => {
    try { thay(await api.bomLessonToggle(id, bat)) } catch (e) { pushToast({ tone: 'err', text: loiChu(e) }) }
  }, [pushToast])

  const xoaBai = useCallback(async (id: number) => {
    try {
      await api.bomLessonDelete(id)
      setLessons((ls) => ls.filter((x) => x.id !== id))
    } catch (e) { pushToast({ tone: 'err', text: loiChu(e) }) }
  }, [pushToast])

  const xoaLan = useCallback(async (id: number | 'tat_ca') => {
    try {
      await api.bomHistoryDelete(id)
      setHistory((h) => (id === 'tat_ca' ? [] : h.filter((r) => r.id !== id)))
      if (id === 'tat_ca' || st?.run_id === id) { theoDoi.current = false; void hoi() }
    } catch (e) { pushToast({ tone: 'err', text: loiChu(e) }) }
  }, [pushToast, st, hoi])

  const cho = lessons.filter((b) => b.status === 'cho_duyet')
  const da = lessons.filter((b) => b.status !== 'cho_duyet')

  return (
    <Panel className="bom">
      <div className="panel__hd">
        <div className="panel__top">
          <IconKhung id="bom" />
          <h2 className="panel__t">BOM</h2>
          <span className="bom__claude">
            {!claude ? <Pill tone="muted">Claude tắt</Pill> : dangKiem || !check ? <Pill tone="muted">Đang kiểm tra Claude…</Pill> : (
              <Pill tone={check.trang_thai === 'san_sang' ? 'ok' : 'warn'}>
                {NHAN_CLAUDE[check.trang_thai]}{check.phien_ban ? ` · ${check.phien_ban}` : ''}
              </Pill>
            )}
            {claude && <button type="button" className="btn" disabled={dangKiem} onClick={() => void kiemTra()}>Kiểm tra</button>}
          </span>
        </div>
      </div>

      <div className="panel__bd bom__bd">
        {claude && check && check.trang_thai !== 'san_sang' && (
          <div className="bom__warn bom__login">
            <span>{check.chi_tiet}</span>
            {check.trang_thai === 'chua_dang_nhap' && (
              <button type="button" className="btn bom__open" onClick={() => void dangNhap()}>Đăng nhập Claude</button>
            )}
            {choDangNhap !== null && (
              <span className="bom__dim">Đã mở cửa sổ đăng nhập — làm theo hướng dẫn trong đó; khung tự kiểm tra lại.</span>
            )}
            {loiDangNhap && <span className="bom__loi">{loiDangNhap}</span>}
          </div>
        )}

        <BomInput
          busy={chay} claude={claude} onClaude={doiClaude} model={model} effort={effort}
          onModel={(m) => { setModel(m); save('bomModel', m) }}
          onEffort={(e) => { setEffort(e); save('bomEffort', e) }}
          onStart={(v) => void batDau(v)}
        />

        <BomRun st={st} startErr={startErr} onCancel={() => void huy()} onOpen={(f, k) => void mo(f, k)} />

        <div className="bom__grid">
          <BomPending items={cho} onDecide={(id, d) => void quyet(id, d)} onLearned={() => void taiBaiHoc()} />
          <div className="bom__side">
            <div className="bom__tabs">
              <button type="button" className={`btn ${ben === 'lich_su' ? 'is-on' : ''}`}
                      aria-pressed={ben === 'lich_su'} onClick={() => setBen('lich_su')}>Lịch sử BOM</button>
              <button type="button" className={`btn ${ben === 'da_duyet' ? 'is-on' : ''}`}
                      aria-pressed={ben === 'da_duyet'} onClick={() => setBen('da_duyet')}>
                {`Bài học (${da.length})`}
              </button>
            </div>
            {ben === 'lich_su'
              ? <BomHistory items={history} onOpen={(f) => void mo(f, 'file')} onDelete={(id) => void xoaLan(id)} />
              : <BomBaiHoc items={da} onToggle={(id, b) => void batTat(id, b)}
                           onDelete={(id) => void xoaBai(id)} onSaved={() => void taiBaiHoc()} />}
          </div>
        </div>
      </div>
    </Panel>
  )
}
