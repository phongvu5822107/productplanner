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

describe('màu trạng thái', () => {
  it('màu theo nghĩa: ổn · chậm/dư · tồn chết · cần nhập · còn lại trung tính', () => {
    expect(iconOf('ỔN').tone).toBe('ok')
    expect(iconOf('CHẬM').tone).toBe('warn')
    expect(iconOf('dư').tone).toBe('warn')
    expect(iconOf('TỒN CHẾT').tone).toBe('crit')
    expect(iconOf('SẮP HẾT').tone).toBe('order')
    expect(iconOf('ĐẶT NGAY').tone).toBe('order')
    expect(iconOf('NGỦ').tone).toBe('idle')
    expect(iconOf('DỰ ÁN').tone).toBe('idle')
    expect(iconOf('HÀNG MẪU').tone).toBe('idle')
    expect(iconOf(null).tone).toBe('idle')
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
