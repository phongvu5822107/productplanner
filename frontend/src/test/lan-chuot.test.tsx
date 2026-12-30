/** Lăn chuột đổi khung (hàm thuần + tích hợp trong Drum) và popover Cài đặt (Task 5). */
import { useState } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { App } from '@/app/App'
import { Drum, type Face } from '@/cockpit/Drum'
import { LAN_DAU, MUC_LAN, buocLan, type MucLan } from '@/cockpit/lanChuot'
import { DESIGN_IDS, type DesignId } from '@/design/designs'
import { installServer } from './server'
import { setNarrow } from './narrow'

const MUC: MucLan[] = [1, 2, 3, 4, 5]
const ev = (deltaY: number, deltaX = 0, deltaMode = 0) => ({ deltaX, deltaY, deltaMode })

describe('buocLan (hàm thuần)', () => {
  it('buoc_lan_du_nguong_moi_muc', () => {
    expect(MUC.map((m) => [MUC_LAN[m].ten, MUC_LAN[m].nguong, MUC_LAN[m].nghi, MUC_LAN[m].xoay])).toEqual([
      ['Chậm', 100, 600, 0.6], ['Vừa', 80, 380, 0.5], ['Nhanh', 60, 220, 0.4],
      ['Rất nhanh', 45, 120, 0.32], ['Tức thì', 30, 40, 0.26],
    ])
    for (const m of MUC) {
      const n = MUC_LAN[m].nguong
      expect(buocLan(LAN_DAU, ev(n), m, 1000).buoc, `mức ${m}`).toBe(1)
      const thieu = buocLan(LAN_DAU, ev(n - 1), m, 1000)
      expect(thieu.buoc).toBe(0)
      expect(thieu.s.don).toBe(n - 1)
      // Phần dư được giữ: thêm 1px là đủ ngưỡng.
      expect(buocLan(thieu.s, ev(1), m, 1001).buoc).toBe(1)
      expect(buocLan(LAN_DAU, ev(-n), m, 1000).buoc).toBe(-1)
      // Một cú lăn rất mạnh vẫn chỉ một mặt, cộng dồn xoá sạch.
      const manh = buocLan(LAN_DAU, ev(n * 5), m, 1000)
      expect(manh).toEqual({ s: { don: 0, khoaDen: 1000 + MUC_LAN[m].nghi }, buoc: 1 })
    }
  })

  it('buoc_lan_khoa_trong_luc_nghi', () => {
    for (const m of MUC) {
      const { nguong, nghi } = MUC_LAN[m]
      const a = buocLan(LAN_DAU, ev(nguong), m, 1000)
      expect(a.buoc).toBe(1)
      const trongKhoa = buocLan({ ...a.s, don: 7 }, ev(nguong * 3), m, 1000 + nghi - 1)
      expect(trongKhoa.buoc, `mức ${m}`).toBe(0)
      expect(trongKhoa.s.don).toBe(0)
      expect(buocLan(trongKhoa.s, ev(nguong), m, 1000 + nghi).buoc).toBe(1)
    }
  })

  it('buoc_lan_doi_deltamode_va_truc_ngang', () => {
    const dong = buocLan(LAN_DAU, ev(2, 0, 1), 1, 0)
    expect(dong.buoc).toBe(0)
    expect(dong.s.don).toBe(80)
    expect(buocLan(LAN_DAU, ev(0.25, 0, 2), 1, 0).buoc).toBe(1)
    expect(buocLan(LAN_DAU, ev(0.2, 0, 2), 1, 0).s.don).toBeCloseTo(80)
    // Trục ngang trội thì dùng deltaX (touchpad vuốt ngang).
    expect(buocLan(LAN_DAU, ev(10, -50), 4, 0).buoc).toBe(-1)
    expect(buocLan(LAN_DAU, ev(10, 30), 4, 0).s.don).toBe(30)
    expect(buocLan(LAN_DAU, ev(-50, 10), 4, 0).buoc).toBe(-1)
  })
})

function dungFaces(n: number): Face[] {
  return Array.from({ length: n }, (_, i) => ({ id: `f${i}`, label: `Mặt ${i}`, node: <p>noi dung {i}</p> }))
}
function dung(at = 'f0', extra: Partial<Parameters<typeof Drum>[0]> = {}) {
  const spun: string[] = []
  const r = render(<Drum faces={dungFaces(4)} at={at} onSpin={(id) => spun.push(id)} wheelSpeed={4} {...extra} />)
  return { spun, ...r }
}
const thanh = () => screen.getByRole('navigation', { name: 'Chuyển khung' })
const mat = (i: number) => document.querySelector<HTMLElement>(`.face[data-slot="${i}"] p`)!
const rig = () => document.querySelector<HTMLElement>('.drum__rig')!

describe('Lăn chuột trong Drum', () => {
  it('lan_tren_thanh_chon_doi_mat', () => {
    let t = dung()
    expect(fireEvent.wheel(thanh(), { deltaY: 100 })).toBe(false) // đã preventDefault
    expect(t.spun).toEqual(['f1'])
    t.unmount()

    t = dung()
    fireEvent.wheel(mat(1), { deltaY: 100 })
    expect(t.spun, 'mặt bên').toEqual(['f1'])
    t.unmount()

    t = dung()
    expect(fireEvent.wheel(mat(0), { deltaY: 100 }), 'mặt trước để trình duyệt cuộn').toBe(true)
    expect(t.spun).toEqual([])
    t.unmount()

    t = dung('f0')
    fireEvent.wheel(thanh(), { deltaY: -100 })
    expect(t.spun, 'mặt đầu lăn lùi').toEqual([])
    t.unmount()

    // Ctrl + lăn là phóng to (WebView2 bật zoom), chụm hai ngón trên touchpad cũng ra
    // wheel có ctrlKey: không được xoay trống, không được chặn trình duyệt.
    t = dung()
    expect(fireEvent.wheel(thanh(), { deltaY: 100, ctrlKey: true }), 'ctrl + lăn').toBe(true)
    expect(fireEvent.wheel(mat(1), { deltaY: 100, metaKey: true }), 'meta + lăn').toBe(true)
    expect(t.spun).toEqual([])
    t.unmount()

    t = dung('f3')
    fireEvent.wheel(thanh(), { deltaY: 100 })
    expect(t.spun, 'mặt cuối lăn tới').toEqual([])
    t.unmount()
  })

  it('lan_khi_co_lop_noi_khong_doi_mat', async () => {
    const user = userEvent.setup()
    // Có lớp nổi aria-modal bất kỳ trong trang.
    let t = dung()
    const lop = document.createElement('div')
    lop.setAttribute('aria-modal', 'true')
    document.body.appendChild(lop)
    expect(fireEvent.wheel(thanh(), { deltaY: 100 })).toBe(true)
    expect(t.spun).toEqual([])
    lop.remove()
    t.unmount()

    // Popover Cài đặt đang mở, lăn trong nó.
    t = dung('f0', { onDesign: async () => true, onWheelSpeed: () => {} })
    await user.click(screen.getByRole('button', { name: 'Cài đặt' }))
    fireEvent.wheel(screen.getByRole('group', { name: 'Cài đặt' }), { deltaY: 100 })
    expect(t.spun).toEqual([])
    t.unmount()

    // Điện thoại.
    setNarrow(true)
    t = dung()
    expect(fireEvent.wheel(thanh(), { deltaY: 100 })).toBe(true)
    expect(t.spun).toEqual([])
    t.unmount()
    setNarrow(false)

    // Trong app thật: tấm cảnh báo đang mở thì trống đứng yên.
    installServer()
    render(<App />)
    await screen.findByRole('button', { name: /^Clone$/i })
    await user.click(screen.getByRole('button', { name: /Chưa có Giá List/ }))
    await screen.findByRole('dialog')
    fireEvent.wheel(thanh(), { deltaY: 200 })
    expect(within(thanh()).getByRole('button', { name: 'Tổng quan' })).toHaveAttribute('aria-current', 'true')
  })

  it('xoay_bang_lan_dung_thoi_gian_cua_muc', async () => {
    const user = userEvent.setup()
    // Đồng hồ giả: lần lăn sau phải qua hết thời gian nghỉ của lần trước.
    let gio = 10_000
    vi.spyOn(performance, 'now').mockImplementation(() => gio)
    dung()
    expect(rig()).toHaveAttribute('data-quick', '0')
    fireEvent.wheel(thanh(), { deltaY: 100 })
    expect(rig()).toHaveAttribute('data-quick', '1')
    expect(rig().style.getPropertyValue('--wheel-t')).toBe('0.32s')
    await user.click(within(thanh()).getByRole('button', { name: 'Mặt 2' }))
    expect(rig()).toHaveAttribute('data-quick', '0')
    gio += 1000
    fireEvent.wheel(thanh(), { deltaY: 100 })
    expect(rig()).toHaveAttribute('data-quick', '1')
    act(() => { document.body.focus() })
    await user.keyboard('{ArrowRight}')
    expect(rig(), 'phím mũi tên giữ 0.6 s').toHaveAttribute('data-quick', '0')
  })
})

/** Drum có Cài đặt như trong app: thiết kế và mức lăn là state của cha. */
function CoCaiDat({ d0 = 'kinh', w0 = 4, onDesign, onWheelSpeed }: {
  d0?: DesignId; w0?: MucLan
  onDesign: (id: DesignId) => Promise<boolean>
  onWheelSpeed: (m: MucLan, o?: { flush?: boolean }) => void
}) {
  const [d, setD] = useState<DesignId>(d0)
  const [w, setW] = useState<MucLan>(w0)
  return (
    <Drum faces={dungFaces(4)} at="f0" onSpin={() => {}} design={d} wheelSpeed={w}
          onDesign={async (id) => { const ok = await onDesign(id); if (ok) setD(id); return ok }}
          onWheelSpeed={(m, o) => { if (o) onWheelSpeed(m, o); else onWheelSpeed(m); setW(m) }} />
  )
}
const TEN_TK = ['Kính hoa', 'Hoàng hôn', 'Vàng kim', 'Ánh trăng', 'Tinh vân', 'Lam tinh', 'Cơ bản']
type Hop = ReturnType<typeof within>
const oChon = (pop: Hop) => pop.getByRole('combobox', { name: 'Thiết kế' }) as HTMLSelectElement

describe('Cài đặt', () => {
  it('cai_dat_co_thiet_ke_va_toc_do', async () => {
    const user = userEvent.setup()
    const onDesign = vi.fn(async () => true)
    const onWheelSpeed = vi.fn()
    render(<CoCaiDat onDesign={onDesign} onWheelSpeed={onWheelSpeed} />)
    const mo = screen.getByRole('button', { name: 'Cài đặt' })
    expect(mo).toHaveAttribute('title', 'Cài đặt')
    await user.click(mo)
    const pop = within(screen.getByRole('group', { name: 'Cài đặt' }))
    // Một dòng: nhãn, ô màu của thiết kế đang dùng, ô chọn đủ mọi thiết kế theo nhóm; Cơ bản đứng riêng ở cuối.
    const chon = oChon(pop)
    expect([...chon.options].map((o) => o.text)).toEqual(TEN_TK)
    expect([...chon.options].map((o) => o.value)).toEqual(DESIGN_IDS)
    expect([...chon.children].map((c) => c instanceof HTMLOptGroupElement
      ? [c.label, [...c.children].map((o) => (o as HTMLOptionElement).text)] : (c as HTMLOptionElement).text)).toEqual([
      ['Sakura', ['Kính hoa', 'Hoàng hôn']], ['Steampunk', ['Vàng kim', 'Ánh trăng']],
      ['Thiên hà', ['Tinh vân', 'Lam tinh']], 'Cơ bản'])
    expect(chon).toHaveValue('kinh')
    const oMau = chon.parentElement!.querySelector('.swt')!
    expect(oMau).toHaveClass('swt--kinh')
    await user.selectOptions(chon, 'Vàng kim')
    expect(onDesign.mock.calls).toEqual([['dongthau']])
    expect(chon).toHaveValue('dongthau')
    expect(oMau).toHaveClass('swt--dongthau')

    const lan = pop.getByLabelText(/^Lăn chuột đổi tab/) as HTMLInputElement
    expect([lan.min, lan.max, lan.step, lan.value]).toEqual(['1', '5', '1', '4'])
    expect(pop.getByText('Rất nhanh')).toBeInTheDocument()
    // Thiết kế đứng đầu, rồi tốc độ lăn, rồi bốn thanh hình học.
    expect(chon.compareDocumentPosition(lan) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(lan.compareDocumentPosition(pop.getByLabelText(/^Rộng/)) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    fireEvent.change(lan, { target: { value: '2' } })
    expect(onWheelSpeed).toHaveBeenCalledWith(2)
    expect(pop.getByText('Vừa')).toBeInTheDocument()
  })

  it('thiet_ke_tai_loi_thi_o_chon_giu_gia_tri_cu', async () => {
    const user = userEvent.setup()
    const onDesign = vi.fn(async () => false)
    render(<CoCaiDat onDesign={onDesign} onWheelSpeed={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Cài đặt' }))
    const chon = oChon(within(screen.getByRole('group', { name: 'Cài đặt' })))
    await user.selectOptions(chon, 'Hoàng hôn')
    expect(onDesign).toHaveBeenCalledWith('hoanghon')
    expect(chon).toHaveValue('kinh')
    expect(chon.parentElement!.querySelector('.swt')).toHaveClass('swt--kinh')
  })

  it('cai_dat_mac_dinh_dua_ve_kinh_va_muc_4', async () => {
    const user = userEvent.setup()
    const onDesign = vi.fn(async () => true)
    const onWheelSpeed = vi.fn()
    render(<CoCaiDat d0="dongthau" w0={2} onDesign={onDesign} onWheelSpeed={onWheelSpeed} />)
    await user.click(screen.getByRole('button', { name: 'Cài đặt' }))
    const pop = within(screen.getByRole('group', { name: 'Cài đặt' }))
    expect(pop.getByText(/Kính hoa, lăn mức 4/)).toBeInTheDocument()
    await user.click(pop.getByRole('button', { name: 'Mặc định' }))
    expect(onDesign).toHaveBeenCalledWith('kinh')
    expect(onWheelSpeed).toHaveBeenCalledWith(4, { flush: true })
    expect(oChon(pop)).toHaveValue('kinh')
    expect(pop.getByText('Rất nhanh')).toBeInTheDocument()
  })

  it('dien_thoai_an_toc_do_lan', async () => {
    setNarrow(true)
    const user = userEvent.setup()
    const onDesign = vi.fn(async () => true)
    const onWheelSpeed = vi.fn()
    render(<CoCaiDat d0="dongthau" w0={2} onDesign={onDesign} onWheelSpeed={onWheelSpeed} />)
    await user.click(screen.getByRole('button', { name: 'Cài đặt' }))
    const pop = within(screen.getByRole('group', { name: 'Cài đặt' }))
    expect([...oChon(pop).options].map((o) => o.text)).toEqual(TEN_TK)
    expect(oChon(pop)).toHaveValue('dongthau')
    expect(pop.queryByLabelText(/^Lăn chuột đổi tab/)).toBeNull()
    for (const t of ['Rộng', 'Cao', 'Khoảng cách', 'Góc']) expect(pop.queryByText(t)).toBeNull()
    // Tốc độ lăn là cấu hình của máy tính (như hình học): Mặc định trên điện thoại không đụng.
    await user.click(pop.getByRole('button', { name: 'Mặc định' }))
    expect(onDesign).toHaveBeenCalledWith('kinh')
    expect(onWheelSpeed).not.toHaveBeenCalled()
  })
})
