import { useCallback, useEffect } from 'react'
import { CheckCircle, FolderOpen, Warning, X } from '@phosphor-icons/react'
import { useApp } from '@/app/store'
import { Spinner } from '@/components/Bits'
import { count } from '@/services/format'
import type { useExport } from './useExport'
import './export.css'

/** Nhóm chứa `model`. Ở chế độ nhiều mã, mã KHÔNG tìm thấy chỉ có chỗ ghi
 *  trong cột Model — tắt nhóm này thì dòng đó ra toàn N/A và không ai biết
 *  mã nào đã sai. */
const NHOM_CO_MODEL = 'Định danh'

export function ExportDialog({ x, multi = false }: {
  x: ReturnType<typeof useExport>
  multi?: boolean
}) {
  const { state, result, error, openError, groups, toggle, confirm,
          retry, open, close } = x
  const { meta } = useApp()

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

  if (state === 'idle') return null

  const nhom = meta?.groups ?? []
  const soCot = new Set(
    nhom.filter((g) => groups.includes(g.title)).flatMap((g) => g.keys)).size
  const thieuModel = multi && !groups.includes(NHOM_CO_MODEL)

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
            <p className="xp__ask">Chọn nhóm thông tin muốn lấy</p>
            <div className="xp__grid">
              {nhom.map((g) => {
                const on = groups.includes(g.title)
                return (
                  <button
                    key={g.title} type="button"
                    className={`xpg ${on ? 'is-on' : ''}`}
                    aria-pressed={on}
                    onClick={() => toggle(g.title)}
                  >
                    <span className="xpg__t">{g.title}</span>
                    <span className="xpg__n mono">{g.keys.length}</span>
                  </button>
                )
              })}
            </div>

            {thieuModel && (
              <p className="xp__warn">
                Chưa bật {NHOM_CO_MODEL} — mã không tìm thấy sẽ ra một dòng
                toàn N/A, không còn chỗ nào ghi mã bạn đã dán.
              </p>
            )}

            <div className="xp__ft">
              <button type="button" className="xp__go" onClick={confirm}
                      disabled={groups.length === 0}>
                Xuất {soCot > 0 ? `${soCot} cột` : ''}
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
