/** Khung Review: các hàm của bảng nhập Model · SL · Giá (dùng chung cho ba nút). */
import { describe, expect, it } from 'vitest'
import { chuDatHang, choTra, coMa, docNhap, luuNhap } from '@/features/review/nhap'

const ROWS = [{ ma: 'A', sl: '10', gia: '' }, { ma: 'B', sl: '', gia: '5' }, { ma: '', sl: '', gia: '7' }]

describe('Review: bảng nhập', () => {
  it('chu_dat_hang_moi_dong_co_ma_hoac_sl', () => {
    expect(chuDatHang(ROWS)).toBe('A\t10\nB\t')
    expect(chuDatHang([{ ma: ' C ', sl: ' 2 ', gia: '' }, { ma: '', sl: '4', gia: '' }])).toBe('C\t2\n\t4')
  })

  it('cho_tra_chi_dong_co_ma_giu_thu_tu', () => {
    expect(choTra(ROWS)).toEqual({ models: ['A', 'B'], sl: ['10', ''] })
    expect(choTra([{ ma: '', sl: '3', gia: '' }, { ma: ' X ', sl: 'abc', gia: '' }])).toEqual({ models: ['X'], sl: ['abc'] })
  })

  it('luu_roi_doc_lai_giu_dong_co_noi_dung_va_mot_dong_trong_cuoi', () => {
    const rows = [{ ma: 'A', sl: '10', gia: '' }, { ma: '', sl: '', gia: '' }, { ma: '', sl: '', gia: '7' }]
    expect(docNhap(luuNhap(rows))).toEqual([
      { ma: 'A', sl: '10', gia: '' }, { ma: '', sl: '', gia: '7' }, { ma: '', sl: '', gia: '' }])
    expect(docNhap('')).toEqual([{ ma: '', sl: '', gia: '' }])
  })

  it('co_ma_bo_qua_ma_chi_co_khoang_trang', () => {
    expect(coMa([{ ma: ' ', sl: '1', gia: '' }])).toBe(false)
    expect(coMa([{ ma: '', sl: '', gia: '' }, { ma: 'X', sl: '', gia: '' }])).toBe(true)
  })
})
