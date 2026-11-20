/** Trạng thái lưu của khung Review (sessionStorage) và lookupMany gửi kèm SL. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/services/api'
import { KHOA, capNhatTrangThai, docTrangThai } from '@/services/trangThai'

afterEach(() => vi.unstubAllGlobals())

/** Một phiên v1 hợp lệ của bản trước Review: có ba khoá cũ, chưa có review/reviewNut. */
const phienCu = (khung: string) => ({
  v: 1, khung, bung: false, tuKhoa: 'abc', loc: {}, cuon: {}, cardSku: null,
  traNhieuMa: 'A\nB', bom: '', datHang: 'A\t3', pl: 'A\t1\t2',
})

describe('Trạng thái lưu: khung Review', () => {
  it('phien_cu_dathang_pl_mo_review', () => {
    for (const khung of ['dathang', 'pl']) {
      sessionStorage.setItem(KHOA, JSON.stringify(phienCu(khung)))
      const t = docTrangThai()
      expect(t, khung).not.toBeNull()
      expect([t!.khung, t!.review, t!.reviewNut, t!.tuKhoa]).toEqual(['review', '', '', 'abc'])
    }
  })

  it('phien_thieu_khoa_cu_van_doc_duoc', () => {
    const { traNhieuMa: _a, datHang: _b, pl: _c, ...moi } = phienCu('stock')
    sessionStorage.setItem(KHOA, JSON.stringify({ ...moi, review: 'A\t1\t', reviewNut: 'review' }))
    const t = docTrangThai()
    expect(t).not.toBeNull()
    expect([t!.khung, t!.review, t!.reviewNut]).toEqual(['stock', 'A\t1\t', 'review'])
  })

  it('luu_va_doc_review', () => {
    capNhatTrangThai({ review: 'A\t2\t', reviewNut: 'pl' })
    const t = docTrangThai()!
    expect([t.review, t.reviewNut]).toEqual(['A\t2\t', 'pl'])
  })

  it('reviewNut_la_thanh_rong', () => {
    sessionStorage.setItem(KHOA, JSON.stringify({ ...phienCu('overview'), review: 5, reviewNut: 'xyz' }))
    const t = docTrangThai()
    expect(t).not.toBeNull()
    expect([t!.review, t!.reviewNut]).toEqual(['', ''])
  })
})

describe('api.lookupMany', () => {
  it('lookupMany_gui_sl_khi_co', async () => {
    const than: string[] = []
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) => {
      than.push(String(init?.body))
      return new Response(JSON.stringify({ asked: 0, rows: [], items: [], missing: [], duplicates: [], overflow: 0 }))
    }))
    await api.lookupMany(['A'], ['2'])
    await api.lookupMany(['A'])
    expect(than).toEqual(['{"models":["A"],"sl":["2"]}', '{"models":["A"]}'])
  })
})
