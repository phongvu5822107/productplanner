import { useCallback, useEffect, useRef, useState } from 'react'
import { AppShell } from './AppShell'
import { AppProvider, useApp } from './store'
import { Boundary } from '@/components/Boundary'
import { ErrorState, Spinner } from '@/components/Bits'
import { ToastRegion } from '@/components/Toasts'
import { Backdrop } from '@/components/Backdrop'
import { clampSlot, Drum, type Face, type Slot } from '@/cockpit/Drum'
import { OverviewPanel } from '@/features/overview/OverviewPanel'
import { MissingPricePanel } from '@/features/issues/MissingPricePanel'
import { DuplicatesPanel } from '@/features/issues/DuplicatesPanel'
import { ResultsPanel } from '@/features/search/ResultsPanel'
import { LookupPanel } from '@/features/search/LookupPanel'
import { useLookup } from '@/features/search/useLookup'
import { ProductCard } from '@/features/search/ProductCard'
import { ExportDialog } from '@/features/search/ExportDialog'
import { useExport } from '@/features/search/useExport'
import { HistoryPanel } from '@/features/history/HistoryPanel'
import { StockPanel } from '@/features/stock/StockPanel'
import { useSearch } from '@/features/search/useSearch'
import { useTick } from '@/features/search/useTick'

function Cockpit() {
  const { meta, overview, booting, bootError, retryBoot, dataVersion } = useApp()
  const s = useSearch(dataVersion)
  const lk = useLookup()
  // Khoá reset gói mọi thứ làm đổi TẬP kết quả. Đổi bất kỳ thứ nào trong đó
  // là tick cũ trỏ tới những dòng không còn trên màn hình nữa.
  const tickSearch = useTick(
    `${s.debQuery}|${JSON.stringify(s.filters)}|${s.order}|${s.direction}`)
  const tickLookup = useTick(lk.text)
  const xp = useExport()

  // Đã tick thì xuất đúng những dòng đó; chưa tick thì gửi TRUY VẤN để backend
  // chạy lại không giới hạn. Gửi danh sách 60 dòng đang hiện sẽ ra một file
  // thiếu phần chưa Tải thêm mà không báo gì.
  const exportSearch = useCallback(() => {
    void xp.run(tickSearch.count > 0
      ? { sku_ids: [...tickSearch.picked] }
      : { query: s.debQuery, filters: s.filters, order: s.order, direction: s.direction })
  }, [xp, tickSearch, s.debQuery, s.filters, s.order, s.direction])

  const exportLookup = useCallback(() => {
    void xp.run(tickLookup.count > 0
      ? { sku_ids: [...tickLookup.picked] }
      : { models: lk.codes })
  }, [xp, tickLookup, lk.codes])
  const [multi, setMulti] = useState(false)
  const [at, setAt] = useState<Slot>(0)
  const [openSku, setOpenSku] = useState<number | null>(null)
  const wasActive = useRef(false)

  const spin = useCallback((slot: Slot) => setAt(clampSlot(slot)), [])

  // Trống tự xoay theo việc đang làm: bắt đầu tìm thì sang Kết quả, xoá hết
  // thì về Tổng quan. Người dùng không phải coi việc xoay là một bước riêng.
  useEffect(() => {
    if (multi) return
    if (s.active && !wasActive.current) setAt(1)
    if (!s.active && wasActive.current) setAt(0)
    wasActive.current = s.active
  }, [s.active, multi])

  // Đổi chế độ thì xoay về khung tương ứng và dọn kết quả của chế độ kia, để
  // không còn số đếm cũ nằm lại trên thanh điều hướng.
  const toggleMulti = useCallback((on: boolean) => {
    setMulti(on)
    setAt(on ? 1 : 0)
    if (on) s.setQuery('')
    else lk.clear()
  }, [s, lk])

  const runLookup = useCallback(() => { setAt(1); void lk.run() }, [lk])

  // Nút Xoá trong panel kết quả. Xoá xong thì về Tổng quan, vì khung Kết quả
  // rỗng không còn gì để nhìn.
  const clearResults = useCallback(() => {
    if (multi) lk.clear()
    else s.reset()
    setAt(0)
  }, [multi, lk, s])

  const faces: Face[] = [
    { slot: -2, label: 'Trùng mã', count: overview?.duplicates.count ?? 0, tone: 'err',
      node: <DuplicatesPanel /> },
    { slot: -1, label: 'Thiếu giá', count: overview?.missing_price.count ?? 0, tone: 'warn',
      node: <MissingPricePanel onOpen={setOpenSku} /> },
    { slot: 0, label: 'Tổng quan',
      node: <OverviewPanel onGo={spin} /> },
    { slot: 1,
      label: multi ? 'Nhiều mã' : 'Kết quả',
      count: multi ? (lk.result?.items.length ?? lk.codes.length) : s.total,
      node: multi ? (
        <LookupPanel
          codes={lk.codes} result={lk.result} loading={lk.loading}
          error={lk.error} onRun={runLookup} onOpen={setOpenSku}
          onClear={clearResults} onExport={exportLookup} tick={tickLookup}
        />
      ) : (
        <ResultsPanel
          query={s.debQuery} active={s.active} items={s.items} total={s.total}
          loading={s.loading} more={s.more} error={s.error}
          onMore={s.loadMore} onOpen={setOpenSku} onClear={clearResults}
          onExport={exportSearch} tick={tickSearch}
        />
      ) },
    { slot: 2, label: 'Lịch sử',
      node: <HistoryPanel /> },
    { slot: 3, label: 'Tồn kho', count: overview?.stock?.skus ?? 0,
      node: <StockPanel onOpen={setOpenSku} /> },
  ]

  // AppShell luôn render, kể cả khi boot hỏng. Một lỗi nạp dữ liệu không được
  // phép cuốn theo ô tìm kiếm và nút Clone ngay — đó chính là hai thứ người
  // dùng cần để thoát khỏi tình trạng lỗi.
  return (
    <>
      <AppShell
        multi={multi} onMulti={toggleMulti}
        codes={lk.text} onCodes={lk.setText}
        codeCount={lk.codes.length} onRunLookup={runLookup}
        query={s.query} onQuery={s.setQuery}
        filters={s.filters} onPatch={s.patch}
        order={s.order} direction={s.direction}
        onSort={(o, d) => { s.setOrder(o); s.setDirection(d) }}
      >
        {booting && <Spinner label="Đang khởi động" />}
        {!booting && bootError && (
          <ErrorState
            message={`${bootError} — kiểm tra xem cửa sổ chạy tool còn mở không.`}
            onRetry={retryBoot}
          />
        )}
        {!booting && !bootError && (
          <Boundary fallback={(msg, reset) => <ErrorState message={msg} onRetry={reset} />}>
            <Drum faces={faces} at={at} onSpin={spin} />
          </Boundary>
        )}
      </AppShell>

      {openSku !== null && meta && (
        <ProductCard meta={meta} skuId={openSku} onClose={() => setOpenSku(null)} />
      )}

      <ExportDialog x={xp} />
    </>
  )
}

export function App() {
  return (
    <AppProvider>
      <Backdrop />
      <Cockpit />
      <ToastRegion />
    </AppProvider>
  )
}
