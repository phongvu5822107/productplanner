import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckCircle, FolderOpen, MagnifyingGlass, Warning, X } from '@phosphor-icons/react'
import { useApp } from '@/app/store'
import { Spinner } from '@/components/Bits'
import { count } from '@/services/format'
import { COT_BAT_BUOC, type useExport } from './useExport'
import './export.css'

/** Bỏ dấu tiếng Việt để gõ "gia list" cũng tìm ra "Giá List". Người đang vội
 *  không bỏ dấu, và bắt họ gõ đúng dấu để tìm một cột là vô lý. */
function khongDau(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
          .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
}

export function ExportDialog({ x }: { x: ReturnType<typeof useExport> }) {
  const { state, result, error, openError, cols, toggle, toggleMany, toggleAll, confirm,
          retry, open, close } = x
  const { meta } = useApp()
  const [tim, setTim] = useState('')

  // Esc đóng. Chặn lan lên trên để nó không đồng thời xoá ô tìm kiếm — cùng
  // lý do đã ghi trong ProductCard.
  useEffect(() => {
    if (state === 'idle') return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { e.stopPropagation(); close() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state, close])

  const onScrim = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) close()
  }, [close])

  /** Nhãn đầy đủ của một cột. `full_label` là tên người dùng đọc được; `key`
   *  chỉ là tên kỹ thuật và không ai tìm theo nó. */
  const nhan = useCallback((k: string) =>
    meta?.columns.find((c) => c.key === k)?.full_label ?? k, [meta])

  /** Nhóm còn cột khớp từ khoá. Nhóm rỗng bị bỏ hẳn — một tiêu đề không có ô
   *  nào bên dưới chỉ làm danh sách dài ra. */
  const hienThi = useMemo(() => {
    const q = khongDau(tim.trim())
    const nhomGoc = meta?.groups ?? []
    if (!q) return nhomGoc
    return nhomGoc
      .map((g) => ({ ...g, keys: g.keys.filter((k) => khongDau(nhan(k)).includes(q)) }))
      .filter((g) => g.keys.length > 0)
  }, [tim, meta, nhan])

  /** Mọi cột có trong bảng chọn (không theo ô tìm — "tất cả" là tất cả). */
  const tatCa = useMemo(() => [...new Set((meta?.groups ?? []).flatMap((g) => g.keys))], [meta])
  const coChon = cols.some((k) => k !== COT_BAT_BUOC)

  if (state === 'idle') return null


  return (
    <div className="xp__scrim" onClick={onScrim}>
      <div className="xp" role="dialog" aria-modal="true" aria-label="Xuất file">
        <div className="xp__hd">
          <span>Xuất file</span>
          <button type="button" className="xp__x" onClick={close} aria-label="Đóng">
            <X size={11} weight="bold" />
          </button>
        </div>

        {state === 'pick' && (
          <>
            <div className="xp__find">
              <MagnifyingGlass size={13} aria-hidden="true" />
              <input
                value={tim} onChange={(e) => setTim(e.target.value)}
                placeholder="Tìm cột…" aria-label="Tìm cột"
                autoComplete="off" spellCheck={false}
              />
              {tim && (
                <button type="button" className="xp__findx" onClick={() => setTim('')}
                        aria-label="Xoá từ khoá">
                  <X size={10} weight="bold" />
                </button>
              )}
            </div>

            <div className="xp__list">
              {hienThi.length === 0 && (
                <p className="xp__none">Không cột nào khớp “{tim}”.</p>
              )}
              {hienThi.map((g) => {
                const du = g.keys.every((k) => cols.includes(k))
                return (
                  <section className="xpn" key={g.title}>
                    {/* Bấm tiêu đề nhóm là "cho tôi cả nhóm này", không phải
                        đảo từng ô: đủ rồi thì tắt hết, còn thiếu thì bật nốt. */}
                    <button
                      type="button" className={`xpn__t ${du ? 'is-on' : ''}`}
                      aria-pressed={du}
                      onClick={() => toggleMany(g.keys)}
                    >
                      {g.title}{' '}
                      <b className="mono">
                        {g.keys.filter((k) => cols.includes(k)).length}/{g.keys.length}
                      </b>
                    </button>
                    <div className="xpn__g">
                      {g.keys.map((k) => {
                        const on = cols.includes(k)
                        const khoa = k === COT_BAT_BUOC
                        return (
                          <button
                            key={k} type="button"
                            className={`xpc ${on ? 'is-on' : ''} ${khoa ? 'is-locked' : ''}`}
                            aria-pressed={on}
                            disabled={khoa}
                            onClick={() => toggle(k)}
                            title={khoa
                              ? `${nhan(k)} — luôn có trong file, là cột đầu tiên`
                              : nhan(k)}
                          >
                            {nhan(k)}{khoa && <b className="xpc__lock">luôn có</b>}
                          </button>
                        )
                      })}
                    </div>
                  </section>
                )
              })}
            </div>

            <div className="xp__ft">
              <button type="button" className="xp__go" onClick={confirm}>
                Xuất {cols.length} cột
              </button>
              {/* Đang có cột chọn sẵn thì nút này là "Bỏ chọn tất cả". */}
              <button type="button" className="xp__all" onClick={() => toggleAll(tatCa)}>
                {coChon ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
              </button>
              <button type="button" className="xp__no" onClick={close}>Huỷ</button>
            </div>
          </>
        )}

        {/* Cố tình KHÔNG có thanh phần trăm — xem chú thích đầu useExport.ts. */}
        {state === 'busy' && <Spinner label="Đang tạo file" />}

        {state === 'error' && (
          <>
            <p className="xp__err">
              <Warning size={14} weight="fill" aria-hidden="true" /> {error}
            </p>
            <div className="xp__ft">
              <button type="button" className="xp__go" onClick={retry}>Thử lại</button>
              <button type="button" className="xp__no" onClick={close}>Đóng</button>
            </div>
          </>
        )}

        {state === 'done' && result && (
          <>
            <p className="xp__ok">
              <CheckCircle size={14} weight="fill" aria-hidden="true" /> Đã tạo xong
            </p>
            <p className="xp__file mono">{result.file}</p>
            <p className="xp__meta">
              {count(result.rows)} dòng
              {result.missing > 0 && ` · ${count(result.missing)} mã không tìm thấy`}
            </p>
            {/* Lỗi mở thư mục hiện ở đây chứ không thay cả hộp thoại: file vẫn
                đã tạo xong, và tên nó vẫn phải đọc được. */}
            {openError && <p className="xp__warn">{openError}</p>}
            <div className="xp__ft">
              <button type="button" className="xp__go" onClick={() => void open()}>
                <FolderOpen size={13} weight="fill" aria-hidden="true" /> Mở thư mục
              </button>
              <button type="button" className="xp__no" onClick={close}>Đóng</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
