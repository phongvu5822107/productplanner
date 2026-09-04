import { useCallback, useEffect } from 'react'
import { CheckCircle, FolderOpen, Warning, X } from '@phosphor-icons/react'
import { Spinner } from '@/components/Bits'
import { count } from '@/services/format'
import type { useExport } from './useExport'
import './export.css'

export function ExportDialog({ x }: { x: ReturnType<typeof useExport> }) {
  const { state, result, error, openError, retry, open, close } = x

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

  return (
    <div className="xp__scrim" onClick={onScrim}>
      <div className="xp" role="dialog" aria-modal="true" aria-label="Xuất file">
        <div className="xp__hd">
          <span>Xuất file</span>
          <button type="button" className="xp__x" onClick={close} aria-label="Đóng">
            <X size={11} weight="bold" />
          </button>
        </div>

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
