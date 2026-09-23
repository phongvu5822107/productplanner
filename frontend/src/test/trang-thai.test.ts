import { describe, expect, it } from 'vitest'
import { iconOf, locCua, phanTram } from '@/features/overview/statusChart'

describe('icon trạng thái', () => {
  it('theo tên, không phân biệt hoa thường và khoảng trắng', () => {
    expect(iconOf('TỒN CHẾT').name).toBe('skull')
    expect(iconOf('  tồn   chết ').name).toBe('skull')
    expect(iconOf('Sắp hết').name).toBe('battery-low')
  })
  it('trạng thái lạ ra dấu hỏi, trống ra gạch ngang', () => {
    expect(iconOf('HÀNG MẪU').name).toBe('question')
    expect(iconOf(null).name).toBe('minus')
  })
})

describe('phần trăm', () => {
  it('dưới 0,5% là <1%, bằng 0 là 0%, còn lại làm tròn', () => {
    expect(phanTram(38894786, 12038894786)).toBe('<1%')
    expect(phanTram(0, 100)).toBe('0%')
    expect(phanTram(5, 0)).toBe('0%')
    expect(phanTram(5400000000, 12038894786)).toBe('45%')
  })
})

describe('bộ lọc khi bấm', () => {
  it('trạng thái có tên và trạng thái trống', () => {
    expect(locCua('DƯ')).toEqual({ status: 'DƯ', stock: 'pos' })
    expect(locCua(null)).toEqual({ missing: 'sale_status', stock: 'pos' })
  })
})
