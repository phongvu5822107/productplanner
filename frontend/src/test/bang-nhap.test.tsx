/** Bảng nhập nhiều cột dùng chung (components/BangNhap): dán, ghép cột, xoá. */
import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { BangNhap, danVaoBang, type CotNhap, type DongBang } from '@/components/BangNhap'

const COTS: CotNhap[] = [
  { key: 'ma', nhan: 'Model' },
  { key: 'sl', nhan: 'SL', so: true },
  { key: 'gia', nhan: 'Giá báo', so: true },
]
const trong = (): DongBang => ({ ma: '', sl: '', gia: '' })

function Bang({ onXoaHet }: { onXoaHet?: () => void }) {
  const [rows, setRows] = useState<DongBang[]>([trong()])
  return <BangNhap cots={COTS} rows={rows} onChange={setRows} nhanBang="Danh sách báo giá"
                   ghep="trai-phai" onXoaHet={onXoaHet} />
}

async function mo() {
  const user = userEvent.setup()
  render(<Bang />)
  return user
}

async function dan(user: ReturnType<typeof userEvent.setup>, nhan: string, chu: string) {
  await user.click(screen.getByLabelText(nhan))
  await user.paste(chu)
}

const val = (nhan: string) => (screen.getByLabelText(nhan) as HTMLInputElement).value

describe('BangNhap — ghép trái sang phải', () => {
  it('dán 3 cột vào ô Model điền đủ ba cột, chừa một dòng trống', async () => {
    const user = await mo()
    await dan(user, 'Model dòng 1', 'A\t1\t100\nB\t2\t200\n')
    expect(screen.getByRole('group', { name: 'Danh sách báo giá' })).toBeInTheDocument()
    expect(val('Model dòng 2')).toBe('B')
    expect(val('SL dòng 2')).toBe('2')
    expect(val('Giá báo dòng 2')).toBe('200')
    expect(val('Model dòng 3')).toBe('')
    expect(screen.queryByLabelText('Model dòng 4')).toBeNull()
  })

  it('dán một cột vào SL chỉ đổi cột SL', async () => {
    const user = await mo()
    await dan(user, 'Model dòng 1', 'A\t1\t100\nB\t2\t200')
    await dan(user, 'SL dòng 1', '5\n6')
    expect([val('SL dòng 1'), val('SL dòng 2')]).toEqual(['5', '6'])
    expect([val('Model dòng 1'), val('Giá báo dòng 2')]).toEqual(['A', '200'])
  })

  it('dán hai ô có tab vào SL điền SL rồi Giá', async () => {
    const user = await mo()
    await dan(user, 'SL dòng 1', '9\t8')
    expect([val('Model dòng 1'), val('SL dòng 1'), val('Giá báo dòng 1')]).toEqual(['', '9', '8'])
  })

  it('dán 4 cột vào ô Model bỏ ô thừa', async () => {
    const user = await mo()
    await dan(user, 'Model dòng 1', 'A\t1\t100\tthừa')
    expect([val('Model dòng 1'), val('SL dòng 1'), val('Giá báo dòng 1')]).toEqual(['A', '1', '100'])
  })

  it('ô số sai tô đỏ; × xoá dòng; Xoá hết về một dòng trống và báo ra ngoài', async () => {
    let xoa = 0
    const user = userEvent.setup()
    render(<Bang onXoaHet={() => { xoa += 1 }} />)
    await dan(user, 'Model dòng 1', 'A\tabc\t100\nB\t2\t0')
    expect(screen.getByLabelText('SL dòng 1')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Giá báo dòng 2')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('SL dòng 2')).not.toHaveAttribute('aria-invalid')
    await user.click(screen.getByRole('button', { name: 'Xoá dòng 1' }))
    expect(val('Model dòng 1')).toBe('B')
    await user.click(screen.getByRole('button', { name: 'Xoá hết' }))
    expect(val('Model dòng 1')).toBe('')
    expect(screen.queryByLabelText('Model dòng 2')).toBeNull()
    expect(xoa).toBe(1)
  })

  it('Enter / mũi tên đi trong cùng cột', async () => {
    const user = await mo()
    await dan(user, 'Model dòng 1', 'A\t1\t100\nB\t2\t200')
    await user.click(screen.getByLabelText('Giá báo dòng 1'))
    await user.keyboard('{Enter}')
    expect(screen.getByLabelText('Giá báo dòng 2')).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(screen.getByLabelText('Giá báo dòng 1')).toHaveFocus()
  })
})

describe('danVaoBang', () => {
  it('đầu-cuối: dán nhiều cột vào cột đầu thì ô đầu → cột đầu, ô cuối → cột cuối', () => {
    const cots: CotNhap[] = [{ key: 'ma', nhan: 'Model' }, { key: 'sl', nhan: 'SL', so: true }]
    const ra = danVaoBang([{ ma: '', sl: '' }], 0, 'ma', 'A\tx\t20\nB', cots, 'dau-cuoi')
    expect(ra).toEqual([{ ma: 'A', sl: '20' }, { ma: 'B', sl: '' }, { ma: '', sl: '' }])
  })

  it('một giá trị đơn thì để trình duyệt tự dán', () => {
    expect(danVaoBang([trong()], 0, 'ma', 'A', COTS, 'trai-phai')).toBeNull()
  })
})
