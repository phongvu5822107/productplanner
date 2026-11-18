/** Vùng đầu vào của khung BOM: thả/chọn file hoặc dán chữ, rồi tuỳ chọn và nút Bốc BOM. */
import { useRef, useState } from 'react'
import type { BomEffort, BomModel } from '@/services/types'
import { BomSwitch } from './BomSwitch'
import { docBase64, TOI_DA } from './docFile'
import {docTrangThai,useNoiDung} from '@/services/trangThai'

export { TOI_DA }

/** Đúng danh sách đuôi server nhận (app/bom/doc.py DUOI). */
const DUOI = ['.xlsx', '.xlsm', '.csv', '.png', '.jpg', '.jpeg', '.webp', '.pdf']
const CAN_CLAUDE = ['.png', '.jpg', '.jpeg', '.webp', '.pdf']

const MODEL: [BomModel, string][] = [['haiku', 'Haiku'], ['sonnet', 'Sonnet'], ['opus', 'Opus']]
const EFFORT: [BomEffort, string][] = [
  ['low', 'Thấp'], ['medium', 'Vừa'], ['high', 'Cao'], ['xhigh', 'Rất cao'], ['max', 'Tối đa']]

export interface BomVao {
  ten_file?: string
  du_lieu_b64?: string
  chu?: string
  cham_toan_bo: boolean
}

export function BomInput({ busy, claude, onClaude, model, effort, onModel, onEffort, onStart }: {
  busy: boolean
  claude: boolean
  onClaude: (on: boolean) => void
  model: BomModel
  effort: BomEffort
  onModel: (m: BomModel) => void
  onEffort: (e: BomEffort) => void
  onStart: (v: BomVao) => void
}) {
  const chon = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<{ ten: string; b64: string } | null>(null)
  const [doc, setDoc] = useState(false)
  const [loi, setLoi] = useState<string | null>(null)
  const [dan, setDan] = useState(()=>!!docTrangThai()?.bom)
  const [chu, setChu] = useNoiDung('bom')
  const [toanBo, setToanBo] = useState(false)
  const [tren, setTren] = useState(false)

  async function nhan(f: File) {
    setLoi(null)
    setFile(null)
    const i = f.name.lastIndexOf('.')
    const duoi = i >= 0 ? f.name.slice(i).toLowerCase() : ''
    if (!DUOI.includes(duoi)) {
      setLoi(`Không đọc được loại file ${duoi || '(không đuôi)'} — dùng Excel, CSV, ảnh hoặc PDF.`)
      return
    }
    if (f.size > TOI_DA) {
      setLoi('File quá 20 MB — tách nhỏ hoặc giảm độ phân giải rồi thử lại.')
      return
    }
    setDoc(true)
    try {
      setFile({ ten: f.name, b64: await docBase64(f) })
      setDan(false)
    } catch {
      setLoi('Không đọc được file trên máy.')
    } finally {
      setDoc(false)
    }
  }

  const coChu = dan && chu.trim() !== ''
  const duoiFile = file ? file.ten.slice(file.ten.lastIndexOf('.')).toLowerCase() : ''
  const thieuClaude = !claude && CAN_CLAUDE.includes(duoiFile)
  const duoc = !busy && !doc && !thieuClaude && (file !== null || coChu)

  function bat() {
    if (!duoc) return
    const tb = claude && toanBo
    if (file) onStart({ ten_file: file.ten, du_lieu_b64: file.b64, cham_toan_bo: tb })
    else onStart({ chu, cham_toan_bo: tb })
  }

  return (
    <div className="bom__in">
      <div
        role="group" aria-label="Thả file BOM"
        className={`bom__drop ${tren ? 'is-over' : ''} ${file ? 'has-file' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setTren(true) }}
        onDragLeave={() => setTren(false)}
        onDrop={(e) => {
          e.preventDefault()
          setTren(false)
          const f = e.dataTransfer?.files?.[0]
          if (f) void nhan(f)
        }}
      >
        {file ? (
          <span className="bom__chip">
            <b className="mono">{file.ten}</b>
            <button type="button" className="bom__x" aria-label="Bỏ file" onClick={() => setFile(null)}>×</button>
          </span>
        ) : (
          <span className="bom__hint">{doc ? 'Đang đọc file…' : 'Thả file Excel, CSV, ảnh hoặc PDF vào đây'}</span>
        )}
        <span className="bom__or">
          <button type="button" className="btn" onClick={() => chon.current?.click()}>Chọn file</button>
          <button type="button" className={`btn ${dan ? 'is-on' : ''}`} aria-pressed={dan}
                  onClick={() => { setDan((v) => !v); setFile(null); setLoi(null) }}>Dán chữ</button>
        </span>
        <input
          ref={chon} type="file" className="bom__file" aria-label="Chọn file BOM"
          accept={DUOI.join(',')}
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) void nhan(f)
          }}
        />
      </div>

      {dan && (
        <textarea
          className="bom__chu mono" aria-label="Danh sách BOM" rows={6} value={chu}
          placeholder={'Mỗi dòng một thiết bị, ví dụ:\nMCCB 3P 160A 35kA\t2\nMCB 1P 20A 6kA\t16'}
          onChange={(e) => setChu(e.target.value)}
        />
      )}

      {loi && <p className="bom__loi" role="alert">{loi}</p>}
      {thieuClaude && <p className="bom__loi" role="alert">Đọc ảnh/PDF cần bật Claude.</p>}

      <div className="bom__opt">
        <BomSwitch on={claude} label="Dùng Claude" onChange={onClaude} />
        {claude && (
          <>
            <BomSwitch on={toanBo} label="Chấm toàn bộ" onChange={setToanBo} />
            <label className="bom__sel">
              <span>Model</span>
              <select value={model} onChange={(e) => onModel(e.target.value as BomModel)}>
                {MODEL.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </label>
            <label className="bom__sel">
              <span>Effort</span>
              <select value={effort} onChange={(e) => onEffort(e.target.value as BomEffort)}>
                {EFFORT.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </label>
          </>
        )}
        <button type="button" className="btn btn--go bom__go" disabled={!duoc} onClick={bat}>Bốc BOM</button>
      </div>
      <p className="bom__fine">
        {claude
          ? 'Dữ liệu gửi lên Claude: các dòng BOM, ứng viên (mã, thông số, tồn, giá List) và ảnh/PDF. Chạy bằng gói Claude đăng nhập trên máy này.'
          : 'Chỉ chạy script trên máy — không gửi gì cho Claude. Dòng chưa chắc để vàng/đỏ trong Excel.'}
      </p>
    </div>
  )
}
