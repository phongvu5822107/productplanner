/** Định dạng số: tiền rút gọn cho ô bento. */
import { describe, expect, it } from 'vitest'
import { cellText, count, money, num } from '@/services/format'

describe('money', () => {
  it('từ một tỷ trở lên rút về tỷ', () => {
    expect(money(12038894786)).toBe('12.04 tỷ')
    expect(money(1000000000)).toBe('1 tỷ')
  })
  it('từ một triệu tới dưới một tỷ rút về tr', () => {
    expect(money(950500000)).toBe('950.5 tr')
    expect(money(1000000)).toBe('1 tr')
  })
  it('dưới một triệu ghi đủ số', () => {
    expect(money(999999)).toBe('999,999')
    expect(money(0)).toBe('0')
  })
  it('trống là gạch ngang, KHÔNG phải 0', () => {
    expect(money(null)).toBe('—')
    expect(money(undefined)).toBe('—')
  })
})

describe('num / count: phẩy ngăn hàng nghìn, chấm cho phần lẻ (như Master Data)', () => {
  it('số nguyên', () => {
    expect(num(647000)).toBe('647,000')
    expect(num(3163000)).toBe('3,163,000')
    expect(count(1598)).toBe('1,598')
  })
  it('số có phần lẻ', () => {
    expect(num(88.2)).toBe('88.2')
    expect(num(1234567.891)).toBe('1,234,567.89')
    expect(cellText(2.2, 'num')).toBe('2.2')
  })
})
