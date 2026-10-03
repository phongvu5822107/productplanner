/** Bài học của khung BOM: chờ duyệt (Duyệt · Bỏ) và đã duyệt (lọc loại, Tắt/Bật).
 *  Mọi bài Claude đề xuất đều chờ người dùng duyệt — bài chưa duyệt không đổi kết quả. */
import { useEffect, useRef, useState } from 'react'
import { Pill } from '@/components/Bits'
import { api, ApiError } from '@/services/api'
import type { BomCode, BomLearn, BomLesson, BomLessonKind } from '@/services/types'
import { docBase64, TOI_DA } from './docFile'

export const LOAI: Record<BomLessonKind, string> = {
  ghi_nho: 'Ghi nhớ', dong_nghia: 'Đồng nghĩa', mac_dinh: 'Mặc định', giai_ma: 'Giải mã',
}

function giaTri(kind: BomLessonKind, gt: unknown, tenMa?: string | null) {
  if (kind === 'ghi_nho') return tenMa ?? `#${String(gt)}`
  if (typeof gt === 'string' || typeof gt === 'number') return String(gt)
  return JSON.stringify(gt)
}

export function noiDung(b: BomLesson) {
  const moi = giaTri(b.kind, b.gia_tri, b.ten_ma)
  return b.cu ? `${b.khoa}: ${giaTri(b.kind, b.cu.gia_tri, b.cu.ten_ma)} → ${moi}` : `${b.khoa} → ${moi}`
}

const loiChu = (e: unknown) => (e instanceof ApiError ? e.message : String(e))

/** Nút "Nạp Excel đã sửa": dòng nào đổi cột Mã Tengen → bài ghi nhớ chờ duyệt. */
function NapExcel({ onDone }: { onDone: () => void }) {
  const chon = useRef<HTMLInputElement>(null)
  const [dang, setDang] = useState(false)
  const [kq, setKq] = useState<BomLearn | null>(null)
  const [loi, setLoi] = useState<string | null>(null)

  async function nap(f: File) {
    setKq(null)
    setLoi(null)
    if (f.size > TOI_DA) { setLoi('File quá 20 MB.'); return }
    setDang(true)
    try {
      setKq(await api.bomLearn(f.name, await docBase64(f)))
      onDone()
    } catch (e) {
      setLoi(loiChu(e))
    } finally {
      setDang(false)
    }
  }

  return (
    <div className="bom__nap">
      <button type="button" className="btn bom__open" disabled={dang} onClick={() => chon.current?.click()}>
        {dang ? 'Đang đọc…' : 'Nạp Excel đã sửa'}
      </button>
      <input ref={chon} type="file" className="bom__file" aria-label="Chọn Excel đã sửa" accept=".xlsx"
             onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void nap(f) }} />
      {loi && <p className="bom__loi" role="alert">{loi}</p>}
      {kq && (
        <div className="bom__dim">
          <p className="bom__ly">{`Đã tạo ${kq.n_de_xuat} bài ghi nhớ chờ duyệt từ lần #${kq.run_id}.`}</p>
          {kq.loi.map((x) => <p key={x} className="bom__ly">{x}</p>)}
        </div>
      )}
    </div>
  )
}

export function BomPending({ items, onDecide, onLearned }: {
  items: BomLesson[]
  onDecide: (id: number, duyet: boolean) => void
  onLearned: () => void
}) {
  const ten = `Bài học chờ duyệt (${items.length})`
  return (
    <section className="bom__box" aria-label={ten}>
      <div className="bom__row">
        <h3 className="bom__h">{ten}</h3>
        <NapExcel onDone={onLearned} />
      </div>
      {items.length === 0 && <p className="bom__dim">Không có bài học nào chờ duyệt.</p>}
      {items.map((b) => (
        <article key={b.id} className="bom__les">
          <div className="bom__row">
            <Pill tone="info">{LOAI[b.kind]}</Pill>
            {b.cu && <Pill tone="warn">Sửa bài cũ</Pill>}
            {b.so_lan > 1 && <span className="bom__dim">{`×${b.so_lan}`}</span>}
          </div>
          <p className="bom__val mono">{noiDung(b)}</p>
          {b.ly_do && <p className="bom__ly">{b.ly_do}</p>}
          {b.bang_chung.length > 0 && (
            <p className="bom__dim">
              {'Bằng chứng: ' + b.bang_chung.map((x) => `dòng ${x.stt} (lần #${x.run_id})`).join(', ')}
            </p>
          )}
          <div className="bom__row bom__act">
            <button type="button" className="btn btn--go" onClick={() => onDecide(b.id, true)}>Duyệt</button>
            <button type="button" className="btn" onClick={() => onDecide(b.id, false)}>Bỏ</button>
          </div>
        </article>
      ))}
    </section>
  )
}

/** Tên loại thiết bị của bộ khớp (app/bom/khop.py: DONG_CAT + PHU + Shunt trip + Công tơ). */
const LOAI_TB = ['MCCB', 'MCB', 'RCBO', 'RCCB', 'ELCB', 'ACB', 'Contactor', 'Shunt trip', 'CT', 'Capacitor',
  'Controller', 'Indicator', 'SPD', 'Ampe kế', 'Vôn kế', 'Chuyển mạch vôn', 'Công tơ']
/** Thông số dùng được trong bài mặc định / giải mã; `so` = giá trị là số. */
const THONG_SO: [string, string, boolean][] = [
  ['cuc', 'Số cực (3P, 3P+N…)', false], ['a', 'Dòng định mức (A)', true], ['ka', 'Dòng cắt (kA)', true],
  ['ma', 'Dòng rò (mA)', true], ['v', 'Điện áp (V)', true], ['tiep', 'Tiếp điểm phụ (1NO+1NC…)', false],
  ['cong', 'Đường cong (B/C/D)', false], ['khung', 'Khung (A)', true], ['khung_hang', 'Khung theo hãng (A)', true],
  ['kvar', 'Công suất tụ (kVAr)', true], ['ty_so', 'Tỉ số CT (…/5A)', true], ['cap', 'Số cấp', true],
  ['vi_tri', 'Số vị trí', true], ['loai', 'Loại thiết bị', false]]
const LA_SO = new Set(THONG_SO.filter(([, , so]) => so).map(([k]) => k))

function giaTriNhap(ts: string, x: string): unknown {
  const t = x.trim()
  if (t.startsWith('$')) return t
  if (LA_SO.has(ts)) { const n = Number(t.replace(',', '.')); return Number.isFinite(n) && t !== '' ? n : t }
  return t
}

/** Form tự thêm bài học — server kiểm hợp lệ như với bài Claude đề xuất; lưu là dùng luôn. */
function ThemBaiHoc({ onSaved, onClose }: { onSaved: () => void; onClose: () => void }) {
  const [kind, setKind] = useState<BomLessonKind>('ghi_nho')
  const [khoa, setKhoa] = useState('')
  const [tim, setTim] = useState('')
  const [ma, setMa] = useState<BomCode[]>([])
  const [chon, setChon] = useState<BomCode | null>(null)
  const [loaiTb, setLoaiTb] = useState('MCCB')
  const [ts, setTs] = useState('cuc')
  const [gt, setGt] = useState('')
  const [dsTs, setDsTs] = useState('')
  const [loi, setLoi] = useState<string | null>(null)
  const [luu, setLuu] = useState(false)

  useEffect(() => {
    if (kind !== 'ghi_nho' || tim.trim() === '') { setMa([]); return }
    let song = true
    const t = window.setTimeout(() => {
      api.bomCodes(tim.trim()).then((r) => { if (song) setMa(r.items) }).catch(() => {})
    }, 250)
    return () => { song = false; window.clearTimeout(t) }
  }, [tim, kind])

  function dung(): [string, unknown] | string {
    if (kind === 'ghi_nho') return chon ? [khoa, chon.sku_id] : 'Chọn một mã Tengen trong danh sách tìm được.'
    if (kind === 'dong_nghia') return [khoa, loaiTb]
    if (kind === 'mac_dinh') return [`${loaiTb}.${ts}`, giaTriNhap(ts, gt)]
    const v: Record<string, unknown> = {}
    for (const d of dsTs.split('\n')) {
      const i = d.indexOf('=')
      if (i <= 0) continue
      const k = d.slice(0, i).trim()
      v[k] = giaTriNhap(k, d.slice(i + 1))
    }
    return [khoa, v]
  }

  async function luuBai() {
    const d = dung()
    if (typeof d === 'string') { setLoi(d); return }
    setLoi(null)
    setLuu(true)
    try {
      await api.bomLessonAdd(kind, d[0], d[1])
      onSaved()
      onClose()
    } catch (e) {
      setLoi(loiChu(e))
    } finally {
      setLuu(false)
    }
  }

  const chonLoaiTb = (
    <label className="bom__sel">
      <span>Loại thiết bị</span>
      <select value={loaiTb} onChange={(e) => setLoaiTb(e.target.value)}>
        {LOAI_TB.map((x) => <option key={x} value={x}>{x}</option>)}
      </select>
    </label>
  )

  return (
    <form className="bom__les bom__form" aria-label="Thêm bài học"
          onSubmit={(e) => { e.preventDefault(); void luuBai() }}>
      <label className="bom__sel">
        <span>Loại bài học</span>
        <select value={kind} onChange={(e) => { setKind(e.target.value as BomLessonKind); setLoi(null) }}>
          {(Object.keys(LOAI) as BomLessonKind[]).map((k) => <option key={k} value={k}>{LOAI[k]}</option>)}
        </select>
      </label>

      {kind === 'ghi_nho' && (
        <>
          <label className="bom__fld"><span>Mã / tên gốc</span>
            <input value={khoa} onChange={(e) => setKhoa(e.target.value)} placeholder="NXM-250S/3300 160A" /></label>
          <label className="bom__fld"><span>Tìm mã Tengen</span>
            <input value={tim} onChange={(e) => { setTim(e.target.value); setChon(null) }} placeholder="model, tên, thông số" /></label>
          {chon && <p className="bom__val mono">{`→ ${chon.model}`}</p>}
          {!chon && ma.length > 0 && (
            <div className="bom__codes">
              {ma.map((m) => (
                <button key={m.sku_id} type="button" className="btn bom__code" onClick={() => setChon(m)}>
                  <b className="mono">{m.model}</b>
                  <span className="bom__dim">{`tồn ${(m.ton_mb ?? 0) + (m.ton_mn ?? 0)}`}</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {kind === 'dong_nghia' && (
        <>
          <label className="bom__fld"><span>Cụm từ</span>
            <input value={khoa} onChange={(e) => setKhoa(e.target.value)} placeholder="APTOMAT KHỐI" /></label>
          {chonLoaiTb}
        </>
      )}
      {kind === 'mac_dinh' && (
        <>
          {chonLoaiTb}
          <label className="bom__sel">
            <span>Thông số</span>
            <select value={ts} onChange={(e) => setTs(e.target.value)}>
              {THONG_SO.filter(([k]) => k !== 'loai' && k !== 'khung_hang').map(([k, t]) => <option key={k} value={k}>{t}</option>)}
            </select>
          </label>
          <label className="bom__fld"><span>Giá trị</span>
            <input value={gt} onChange={(e) => setGt(e.target.value)} /></label>
        </>
      )}
      {kind === 'giai_ma' && (
        <>
          <label className="bom__fld"><span>Regex trên mã gốc</span>
            <input className="mono" value={khoa} onChange={(e) => setKhoa(e.target.value)} placeholder="^NXM-?(\d+)" /></label>
          <label className="bom__fld"><span>Thông số giải ra</span>
            <textarea className="mono" rows={3} value={dsTs} onChange={(e) => setDsTs(e.target.value)}
                      placeholder={'khung=$1\nloai=MCCB'} /></label>
          <p className="bom__dim">{'Mỗi dòng một "thông số=giá trị"; $1, $2… là nhóm bắt của regex.'}</p>
        </>
      )}

      {loi && <p className="bom__loi" role="alert">{loi}</p>}
      <div className="bom__row bom__act">
        <button type="submit" className="btn btn--go" disabled={luu}>Lưu bài học</button>
        <button type="button" className="btn" onClick={onClose}>Đóng</button>
      </div>
    </form>
  )
}

const TRANG_THAI: [string, string][] = [['da_duyet', 'Đã duyệt'], ['da_bo', 'Đã bỏ'], ['tat_ca', 'Tất cả']]

/** Bài học không còn chờ duyệt: lọc trạng thái/loại, Tắt/Bật, Xoá hẳn, tự thêm.
 *  Mặc định THU GỌN (chỉ tóm tắt số bài) — danh sách có thể dài, chỉ mở khi cần xem. */
export function BomBaiHoc({ items, onToggle, onDelete, onSaved }: {
  items: BomLesson[]
  onToggle: (id: number, bat: boolean) => void
  onDelete: (id: number) => void
  onSaved: () => void
}) {
  const [loai, setLoai] = useState<BomLessonKind | ''>('')
  const [tt, setTt] = useState('da_duyet')
  const [hoi, setHoi] = useState<number | null>(null)
  const [them, setThem] = useState(false)
  const [mo, setMo] = useState(false)
  const dem = (st: string) => items.filter((b) => b.status === st).length
  const hien = items.filter((b) => (tt === 'tat_ca' || (tt === 'da_bo' ? b.status === 'da_bo'
    : b.status === 'da_duyet' || b.status === 'tat')) && (!loai || b.kind === loai))
  return (
    <section className="bom__box" aria-label="Bài học">
      <div className="bom__row">
        <span className="bom__dim">{`${dem('da_duyet')} đang dùng · ${dem('tat')} đã tắt · ${dem('da_bo')} đã bỏ`}</span>
        <button type="button" className="btn bom__open" aria-expanded={mo} onClick={() => setMo((v) => !v)}>
          {mo ? 'Thu gọn' : `Xem toàn bộ (${items.length})`}
        </button>
        {!them && <button type="button" className="btn bom__tog" onClick={() => setThem(true)}>Thêm bài học</button>}
      </div>
      {them && <ThemBaiHoc onSaved={onSaved} onClose={() => setThem(false)} />}
      {mo && (<>
      <div className="bom__row">
        <label className="bom__sel">
          <span>Trạng thái</span>
          <select value={tt} onChange={(e) => setTt(e.target.value)}>
            {TRANG_THAI.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
        <label className="bom__sel">
          <span>Lọc loại</span>
          <select value={loai} onChange={(e) => setLoai(e.target.value as BomLessonKind | '')}>
            <option value="">Tất cả</option>
            {(Object.keys(LOAI) as BomLessonKind[]).map((k) => <option key={k} value={k}>{LOAI[k]}</option>)}
          </select>
        </label>
      </div>
      {hien.length === 0 && <p className="bom__dim">Chưa có bài học nào.</p>}
      {hien.map((b) => {
        const bat = b.status === 'da_duyet'
        return (
          <article key={b.id} className={`bom__les ${bat ? '' : 'is-off'}`}>
            <div className="bom__row">
              <Pill tone={bat ? 'info' : 'muted'}>{LOAI[b.kind]}</Pill>
              {b.nguon === 'co_san' && <span className="bom__dim">Có sẵn</span>}
              {b.nguon === 'tay' && <span className="bom__dim">Nhập tay</span>}
              {b.status === 'da_bo' && <span className="bom__dim">Đã bỏ</span>}
              <span className="bom__act bom__tog">
                {hoi === b.id ? (
                  <>
                    <span className="bom__dim">Xoá hẳn?</span>
                    <button type="button" className="btn bom__xoa" aria-label="Xác nhận xoá"
                            onClick={() => { setHoi(null); onDelete(b.id) }}>Xoá</button>
                    <button type="button" className="btn" onClick={() => setHoi(null)}>Không</button>
                  </>
                ) : (
                  <>
                    {b.status !== 'da_bo' && (
                      <button type="button" className="btn" onClick={() => onToggle(b.id, !bat)}>{bat ? 'Tắt' : 'Bật'}</button>
                    )}
                    <button type="button" className="btn" onClick={() => setHoi(b.id)}>Xoá</button>
                  </>
                )}
              </span>
            </div>
            <p className="bom__val mono">{noiDung(b)}</p>
            {b.ly_do && <p className="bom__ly">{b.ly_do}</p>}
          </article>
        )
      })}
      </>)}
    </section>
  )
}
