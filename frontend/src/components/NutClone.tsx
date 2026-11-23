import { ArrowsClockwise, FileXls } from '@phosphor-icons/react'
import { useApp } from '@/app/store'

export function NutClone() {
  const { meta, cloning, picking, cloneNow, pickSource } = useApp()

  return (
    <div className="split" role="group" aria-label="Nguồn và clone">
      <button type="button" className={`btn btn--sq${picking ? ' is-down' : ''}`}
              aria-label="Chọn file Excel nguồn"
              title={meta?.source_path || 'Chưa chọn file nguồn'}
              aria-pressed={picking} aria-disabled={cloning}
              onClick={() => void pickSource()}>
        <FileXls size={15} aria-hidden="true" />
      </button>
      <button type="button" className={`btn btn--go btn--clone${cloning ? ' is-down' : ''}`}
              aria-label={cloning ? 'Đang clone…' : 'Clone'}
              aria-pressed={cloning} aria-disabled={picking}
              onClick={() => void cloneNow()}>
        <ArrowsClockwise size={14} weight="bold" className={cloning ? 'spin' : ''} />
        <span className="btn__t">{cloning ? 'Đang clone…' : 'Clone'}</span>
      </button>
    </div>
  )
}
