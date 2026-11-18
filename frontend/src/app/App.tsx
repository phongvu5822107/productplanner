import { useCallback, useEffect, useRef, useState } from 'react'
import { AppShell } from './AppShell'
import { AppProvider, useApp } from './store'
import { Boundary } from '@/components/Boundary'
import { ErrorState, Spinner } from '@/components/Bits'
import { ToastRegion } from '@/components/Toasts'
import { Backdrop } from '@/components/Backdrop'
import { Drum, type Face, type FaceId } from '@/cockpit/Drum'
import { OverviewPanel } from '@/features/overview/OverviewPanel'
import { IssueSheet, type IssueKind } from '@/features/issues/IssueSheet'
import { ResultsPanel } from '@/features/search/ResultsPanel'
import { LookupPanel } from '@/features/search/LookupPanel'
import { useLookup } from '@/features/search/useLookup'
import { ProductCard } from '@/features/search/ProductCard'
import { ExportDialog } from '@/features/search/ExportDialog'
import { useExport } from '@/features/search/useExport'
import { HistoryPanel } from '@/features/history/HistoryPanel'
import { StockPanel, type StockPreset } from '@/features/stock/StockPanel'
import { TodoPanel, type TodoPreset } from '@/features/todo/TodoPanel'
import { BomPanel } from '@/features/bom/BomPanel'
import { DatHangPanel } from '@/features/dathang/DatHangPanel'
import { PlPanel } from '@/features/pl/PlPanel'
import { useNarrow } from '@/services/useNarrow'
import type { SearchFilters, TaskSku } from '@/services/types'
import { useSearch } from '@/features/search/useSearch'
import { useTick } from '@/features/search/useTick'
import {docTrangThai,capNhatTrangThai,khoiPhucCuon} from '@/services/trangThai'
import {api} from '@/services/api'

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
    xp.ask(tickSearch.count > 0
      ? { sku_ids: [...tickSearch.picked] }
      : { query: s.debQuery, filters: s.filters, order: s.order, direction: s.direction })
  }, [xp, tickSearch, s.debQuery, s.filters, s.order, s.direction])

  const exportLookup = useCallback(() => {
    xp.ask(tickLookup.count > 0
      ? { sku_ids: [...tickLookup.picked] }
      : { models: lk.codes })
  }, [xp, tickLookup, lk.codes])
  const [multi, setMulti] = useState(()=>!!docTrangThai()?.traNhieuMa)
  const [at, setAt] = useState<FaceId>(()=>docTrangThai()?.khung??'overview')
  const [openSku, setOpenSku] = useState<number | null>(null)
  const [issue, setIssue] = useState<IssueKind | null>(null)
  const wasActive = useRef(s.active)
  const restoredCard=useRef(docTrangThai()?.cardSku)
  useEffect(()=>{let alive=true;const id=Number(restoredCard.current);if(id>0)void api.product(id).then(r=>{if(alive&&r.product)setOpenSku(id)}).catch(()=>{});return()=>{alive=false}},[])
  useEffect(()=>{capNhatTrangThai({khung:at,cardSku:openSku===null?null:String(openSku)})},[at,openSku])
  useEffect(()=>{if(booting)return;const frame=requestAnimationFrame(khoiPhucCuon);const timer=setTimeout(khoiPhucCuon,250);return()=>{cancelAnimationFrame(frame);clearTimeout(timer)}},[booting])

  const spin = useCallback((id: FaceId) => setAt(id), [])

  // Khung BOM, Đặt hàng và P&L chỉ có trên máy tính (gọi Claude bằng gói của chủ
  // máy, ghi file vào outputs/ của máy). Đang ở một trong ba mà cửa sổ hẹp lại
  // thì về mặt đầu.
  const narrow = useNarrow()
  useEffect(() => {
    if (narrow && (at === 'bom' || at === 'dathang' || at === 'pl')) setAt('overview')
  }, [narrow, at])

  // Bấm một dòng biểu đồ Trạng thái: xoay sang Tồn kho và giao cho nó bộ
  // lọc. `n` tăng để bấm lại đúng dòng cũ vẫn là một lệnh mới.
  const [stockPreset, setStockPreset] = useState<StockPreset>()
  const openStatus = useCallback((filters: SearchFilters) => {
    setStockPreset((p) => ({ filters, n: (p?.n ?? 0) + 1 }))
    setAt('stock')
  }, [])
  const presetDone = useCallback(() => setStockPreset(undefined), [])

  // Lệnh mở khung Việc: ô Tổng quan (đặt nhóm Nhắc) và nút "Thêm việc cho mã này" của
  // card SKU (card trống gắn sẵn mã). Cùng cơ chế với Tồn kho: `n` tăng mỗi lệnh.
  const [todoPreset, setTodoPreset] = useState<TodoPreset>()
  const openTodo = useCallback((group?: 'need' | 'stale') => {
    setTodoPreset((p) => ({ group, n: (p?.n ?? 0) + 1 }))
    setAt('todo')
  }, [])
  const addTodoFor = useCallback((sku: TaskSku) => {
    setTodoPreset((p) => ({ skus: [sku], n: (p?.n ?? 0) + 1 }))
    // Đóng cả lớp nổi cảnh báo nằm dưới card: không thì khung Việc vừa xoay tới vẫn bị
    // che sau nó, và người dùng thấy như không có gì xảy ra.
    setIssue(null)
    setOpenSku(null)
    setAt('todo')
  }, [])
  const todoDone = useCallback(() => setTodoPreset(undefined), [])

  // Trống tự xoay theo việc đang làm: bắt đầu tìm thì sang Kết quả, xoá hết
  // thì về Tổng quan. Người dùng không phải coi việc xoay là một bước riêng.
  useEffect(() => {
    if (multi) return
    if (s.active && !wasActive.current) setAt('results')
    if (!s.active && wasActive.current) setAt('overview')
    wasActive.current = s.active
  }, [s.active, multi])

  // Đổi chế độ thì xoay về khung tương ứng và dọn kết quả của chế độ kia, để
  // không còn số đếm cũ nằm lại trên thanh điều hướng.
  const toggleMulti = useCallback((on: boolean) => {
    setMulti(on)
    setAt(on ? 'results' : 'overview')
    if (on) s.setQuery('')
    else lk.clear()
  }, [s, lk])

  const runLookup = useCallback(() => { setAt('results'); void lk.run() }, [lk])

  // Nút Xoá trong panel kết quả. Xoá xong thì về Tổng quan, vì khung Kết quả
  // rỗng không còn gì để nhìn.
  const clearResults = useCallback(() => {
    if (multi) lk.clear()
    else s.reset()
    setAt('overview')
  }, [multi, lk, s])

  const need = overview?.todo?.need ?? 0
  const faces: Face[] = [
    { id: 'overview', label: 'Tổng quan',
      node: <OverviewPanel onOpenIssue={setIssue} onStatus={openStatus} onOpenTodo={openTodo} /> },
    { id: 'results',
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
          filters={s.filters} onPatch={s.patch}
          order={s.order} direction={s.direction}
          onSort={(o, d) => { s.setOrder(o); s.setDirection(d) }}
        />
      ) },
    { id: 'history', label: 'Lịch sử',
      node: <HistoryPanel /> },
    { id: 'stock', label: 'Tồn kho', count: overview?.stock?.skus ?? 0,
      node: <StockPanel onOpen={setOpenSku} preset={stockPreset} onPresetDone={presetDone} /> },
    // Số trên nút là việc CẦN XỬ LÝ (quá hạn + đến hạn); 0 thì không hiện số.
    { id: 'todo', label: 'Việc', count: need > 0 ? need : undefined,
      tone: need > 0 ? 'warn' : undefined,
      node: <TodoPanel onOpenSku={setOpenSku} escLocked={openSku !== null}
                       preset={todoPreset} onPresetDone={todoDone} active={at === 'todo'} /> },
    ...(narrow ? [] : [
      { id: 'bom', label: 'BOM', node: <BomPanel active={at === 'bom'} /> },
      { id: 'dathang', label: 'Đặt hàng', node: <DatHangPanel active={at === 'dathang'} /> },
      { id: 'pl', label: 'P&L', node: <PlPanel active={at === 'pl'} /> },
    ]),
  ]

  // AppShell luôn render, kể cả khi boot hỏng. Một lỗi nạp dữ liệu không được
  // phép cuốn theo ô tìm kiếm và nút Clone — đó chính là hai thứ người
  // dùng cần để thoát khỏi tình trạng lỗi.
  return (
    <>
      <AppShell
        multi={multi} onMulti={toggleMulti}
        codes={lk.text} onCodes={lk.setText}
        codeCount={lk.codes.length} onRunLookup={runLookup}
        query={s.query} onQuery={s.setQuery}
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

      {/* THỨ TỰ QUAN TRỌNG. Hai lớp nổi dùng chung `.scrim` với cùng z-index,
          nên cái đứng SAU trong DOM nằm trên. Card mở TỪ TRONG lớp nổi cảnh
          báo, nên nó phải render sau — đảo lại là bấm một dòng trong danh
          sách trông như không có gì xảy ra: card mount đúng nhưng nằm dưới
          màn đục của lớp nổi, và rộng hơn nó nên bị che kín.

          `escLocked` gỡ phím Esc của lớp nổi trong lúc card đang mở. Hai
          handler cùng gắn capture-phase trên document, `stopPropagation` không
          chặn được listener kia trên CÙNG một node — một cú Esc sẽ đóng cả
          hai, và người dùng mất luôn danh sách vừa tra. */}
      {issue && <IssueSheet kind={issue} onOpen={setOpenSku}
                            escLocked={openSku !== null}
                            onClose={() => setIssue(null)} />}

      {openSku !== null && meta && (
        <ProductCard meta={meta} skuId={openSku} onClose={() => setOpenSku(null)}
                     onOpenSku={setOpenSku} onAddTodo={addTodoFor} />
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
