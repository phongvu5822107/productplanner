/** Phần kết quả Đặt hàng: đèn Đủ / Thiếu / Mã mới, tick · SL đặt · lý do · gợi ý mã,
 *  Xuất 2 phiếu + check_ERP, kết quả xuất và Lịch sử xuất.
 *
 *  Mỗi lần `lenh` tăng là một lần bấm Review với `text` lúc đó (đổi `text` so với lần
 *  trước thì bỏ mọi chỉnh sửa); server điền tồn / bán 3 tháng / hàng đang về / KD giữ.
 *  Tick, SL đặt, lý do và gợi ý đã chọn chỉ là trạng thái ở đây. Xuất gửi lại ĐÚNG chữ
 *  đã review cộng những gì người dùng sửa — mọi con số trên phiếu do server tính lại từ DB.
 *
 *  Lịch sử xuất nạp ở lần bấm đầu (hoặc khi `active` lần đầu, cho khung Đặt hàng cũ).
 *  `lenh` = 0 và chưa `active`: không gọi gì. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '@/app/store'
import { Pill } from '@/components/Bits'
import { api, ApiError } from '@/services/api'
import { num } from '@/services/format'
import type { DhDen, DhDong, DhFiles, DhLan, DhReview, DhSua } from '@/services/types'
import '@/components/ketqua.css'
import './dathang.css'

const loiChu = (e: unknown) => (e instanceof ApiError ? e.message : String(e))
const ngayNgan = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`
/** SL theo quy ước số của Master: phẩy ngăn hàng nghìn. Trống / chữ → NaN. */
const docSo = (s: string) => {
  const t = s.trim().replace(/,/g, '')
  return t === '' ? Number.NaN : Number(t)
}

type Loc = 'tat_ca' | DhDen
const LOC: [Loc, string][] = [['tat_ca', 'Tất cả'], ['thieu', 'Thiếu'], ['du', 'Đủ'], ['moi', 'Mã mới']]
const DEN: Record<DhDen, { tone: 'ok' | 'err' | 'info'; label: string }> = {
  du: { tone: 'ok', label: 'Đủ' }, thieu: { tone: 'err', label: 'Thiếu' }, moi: { tone: 'info', label: 'Mã mới' },
}
const FILE: [keyof DhFiles, string][] = [
  ['trinh_chieu', 'Trình chiếu'], ['trinh_ky', 'Trình ký'], ['check_erp', 'check_ERP']]

/** Chỉnh sửa trên một dòng. SL giữ nguyên chữ người dùng gõ để báo sai đúng chỗ. */
interface Sua { tick?: boolean; sl?: string; ly_do?: string }
interface DaReview { text: string; chon: Record<number, number> }

function hieuLuc(x: DhDong, s: Sua | undefined, thang: number) {
  const tick = x.den !== 'moi' && (s?.tick ?? (x.den === 'thieu' && x.sl_dat > 0))
  const slChu = s?.sl ?? String(x.sl_dat)
  return { x, tick, slChu, sl: docSo(slChu), lyDo: s?.ly_do ?? `Theo sale plan tháng ${thang}` }
}

interface Props {
  /** Số lần bấm Review; 0 = chưa bấm. */
  lenh: number
  /** Chữ gửi server: mỗi dòng "mã\tSL". */
  text: string
  thang: number
  nguoi: string
  /** Khung đang mở — có thì nạp Lịch sử xuất ngay lần đầu, chưa cần bấm. */
  active?: boolean
  /** Báo đang review — khung nhập dùng để khoá nút. */
  onDang?: (dang: boolean) => void
}

export function DatHangKetQua({ lenh, text, thang, nguoi, active = false, onDang }: Props) {
  const { dataVersion, pushToast } = useApp()
  const [kq, setKq] = useState<DhReview | null>(null)
  const [daReview, setDaReview] = useState<DaReview | null>(null)
  const [dang, setDang] = useState(false)
  const [loi, setLoi] = useState<string | null>(null)
  const [sua, setSua] = useState<Record<string, Sua>>({})
  const [loc, setLoc] = useState<Loc>('tat_ca')
  const [xuat, setXuat] = useState<{ dang: boolean; files: DhFiles | null; loi: string | null }>(
    { dang: false, files: null, loi: null })
  const [lichSu, setLichSu] = useState<DhLan[]>([])
  const [lsLoi, setLsLoi] = useState<string | null>(null)
  /** Đang hỏi lại trước khi xoá lần xuất nào (hoặc tất cả). */
  const [hoiXoa, setHoiXoa] = useState<number | 'tat_ca' | null>(null)
  const daMo = useRef(false)
  /** Chỉ câu trả lời của lần Review mới nhất được vào bảng. */
  const lan = useRef(0)

  const baoDang = useRef(onDang)
  baoDang.current = onDang
  useEffect(() => { baoDang.current?.(dang) }, [dang])

  const taiLichSu = useCallback(async () => {
    try {
      setLichSu((await api.datHangLichSu()).items)
      setLsLoi(null)
    } catch (e) { setLsLoi(loiChu(e)) }
  }, [])

  const moLichSu = useCallback(() => {
    if (daMo.current) return
    daMo.current = true
    void taiLichSu()
  }, [taiLichSu])

  useEffect(() => { if (active) moLichSu() }, [active, moLichSu])

  const chay = useCallback(async (t: string, chon: Record<number, number>) => {
    const n = ++lan.current
    setDang(true)
    setLoi(null)
    try {
      const r = await api.datHangReview({ text: t, thang_plan: thang, chon })
      if (n !== lan.current) return
      setKq(r)
      setDaReview({ text: t, chon })
    } catch (e) {
      if (n === lan.current) setLoi(loiChu(e))
    } finally {
      if (n === lan.current) setDang(false)
    }
  }, [thang])

  // Bấm Review (lenh tăng) → review `text` của lần bấm đó. Danh sách đổi so với lần
  // trước thì bỏ mọi chỉnh sửa và gợi ý đã chọn.
  const nay = useRef({ text, daReview, chay })
  nay.current = { text, daReview, chay }
  useEffect(() => {
    if (lenh === 0) return
    moLichSu()
    const { text: t, daReview: dr, chay: c } = nay.current
    const doi = dr === null || dr.text !== t
    if (doi) setSua({})
    setXuat({ dang: false, files: null, loi: null })
    void c(t, doi || !dr ? {} : dr.chon)
  }, [lenh, moLichSu])

  // Clone xong (số liệu Master đổi) thì review lại cùng danh sách, giữ chỉnh sửa.
  const dv = useRef(dataVersion)
  useEffect(() => {
    if (dv.current === dataVersion) return
    dv.current = dataVersion
    if (daReview) void chay(daReview.text, daReview.chon)
  }, [dataVersion, daReview, chay])

  /** Bỏ kết quả review và mọi chỉnh sửa trên nó (tick, SL, lý do, gợi ý đã
   *  chọn). Bảng nhập Model · SL giữ nguyên — xoá nó là nút "Xoá hết". */
  const xoaReview = () => {
    lan.current += 1            // câu trả lời của lần Review đang bay (nếu có) bị bỏ
    setKq(null)
    setDaReview(null)
    setSua({})
    setLoc('tat_ca')
    setLoi(null)
    setDang(false)
  }

  /** Xoá hẳn lần xuất khỏi dat_hang.db (file Excel giữ). Đang có review thì
   *  review lại để cột "Đặt lần trước" bỏ số của lần vừa xoá. */
  const xoaLan = async (id: number | 'tat_ca') => {
    setHoiXoa(null)
    try {
      await api.datHangXoaLan(id)
      setLichSu((h) => (id === 'tat_ca' ? [] : h.filter((l) => l.id !== id)))
      if (daReview) void chay(daReview.text, daReview.chon)
    } catch (e) { pushToast({ tone: 'err', text: loiChu(e) }) }
  }

  const chonGoiY = (x: DhDong, skuId: number | null) => {
    if (!daReview) return
    const chon = { ...daReview.chon }
    for (const s of x.stt_nhap) {
      if (skuId === null) delete chon[s]
      else chon[s] = skuId
    }
    void chay(daReview.text, chon)
  }

  const doiSua = (khoa: string, s: Sua) => setSua((m) => ({ ...m, [khoa]: { ...m[khoa], ...s } }))

  const mo = useCallback(async (file: string, kieu: 'file' | 'thu_muc') => {
    try { await api.datHangMo(file, kieu) } catch (e) { pushToast({ tone: 'err', text: loiChu(e) }) }
  }, [pushToast])

  const dong = useMemo(() => (kq?.dong ?? []).map((x) => hieuLuc(x, sua[x.khoa], thang)), [kq, sua, thang])
  const sai = dong.filter((d) => d.tick && !(d.sl > 0)).map((d) =>
    `${d.x.ma_nhap}: ${Number.isFinite(d.sl) ? 'SL đặt phải > 0' : 'SL đặt không phải số'}`)
  const nPhieu = dong.filter((d) => d.tick).length
  const nMoi = kq?.dem.moi ?? 0
  const cu = daReview !== null && daReview.text !== text
  const duocXuat = kq !== null && !cu && !dang && !xuat.dang && sai.length === 0 && nPhieu + nMoi > 0
  const nhanXuat = (nPhieu > 0 ? `Xuất 2 phiếu · ${nPhieu} dòng` : 'Xuất')
    + (nMoi > 0 ? ` + check_ERP · ${nMoi} mã` : '')

  const bamXuat = async () => {
    if (!duocXuat || !daReview) return
    const gui: Record<string, DhSua> = {}
    for (const { x } of dong) {
      const s = sua[x.khoa]
      if (!s || x.den === 'moi') continue
      const o: DhSua = {}
      if (s.tick !== undefined) o.tick = s.tick
      // Chỉ gửi SL đọc được. Chữ sai ở dòng ĐÃ tick thì nút Xuất đã khoá; ở
      // dòng bỏ tick thì SL không đi vào phiếu, gửi lên chỉ làm server từ chối.
      if (s.sl !== undefined && Number.isFinite(docSo(s.sl))) o.sl_dat = docSo(s.sl)
      if (s.ly_do !== undefined) o.ly_do = s.ly_do
      if (Object.keys(o).length > 0) gui[x.khoa] = o
    }
    setXuat({ dang: true, files: null, loi: null })
    try {
      const r = await api.datHangXuat({ text: daReview.text, thang_plan: thang, chon: daReview.chon,
                                        sua: gui, nguoi_de_nghi: nguoi.trim() })
      setXuat({ dang: false, files: r.files, loi: null })
      pushToast({ tone: 'ok', text: `Đã xuất ${FILE.filter(([k]) => r.files[k]).length} file vào outputs/` })
      void taiLichSu()
    } catch (e) {
      setXuat({ dang: false, files: null, loi: loiChu(e) })
    }
  }

  const hien = loc === 'tat_ca' ? dong : dong.filter((d) => d.x.den === loc)
  const dauTien = xuat.files ? FILE.map(([k]) => xuat.files![k]).find((f): f is string => !!f) : undefined

  return (
    <div className="kq">
    {loi && <p className="dh__loi" role="alert">{loi}</p>}

    {kq && (
      <>
        {kq.loi_nhap.length > 0 && (
          <div className="kq__warn">
            <b>{`Bỏ ${kq.loi_nhap.length} dòng không đọc được:`}</b>
            <ul>{kq.loi_nhap.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
        )}
        {!kq.co_dang_ve && <p className="kq__warn">Master chưa có cột "Hàng đang về" — đang tính 0.</p>}
        {!kq.co_giu && (
          <p className="kq__warn">Chưa đọc được KD giữ hàng (sheet Stockuptodate) — đang tính 0.</p>
        )}

        <div className="kq__dem">
          <span>
            {`Đủ ${kq.dem.du} · Thiếu ${kq.dem.thieu} · Mã mới ${kq.dem.moi}`
              + (kq.dem.gop > 0 ? ` · gộp ${kq.dem.gop}` : '')}
          </span>
          <button type="button" className="btn kq__btn" onClick={xoaReview}
                  title="Bỏ kết quả Đặt hàng và mọi chỉnh sửa, giữ bảng nhập">Xoá review</button>
          <button type="button" className="btn kq__btn" disabled={!duocXuat}
                  onClick={() => void bamXuat()}>{xuat.dang ? 'Đang xuất…' : nhanXuat}</button>
          <span className="dh__loc" role="group" aria-label="Lọc theo đèn">
            {LOC.map(([k, ten]) => (
              <button key={k} type="button" className={`btn dh__btn ${loc === k ? 'is-on' : ''}`}
                      aria-pressed={loc === k} onClick={() => setLoc(k)}>{ten}</button>
            ))}
          </span>
        </div>

        {kq.dong.length === 0 ? <p className="dh__nho">Không có dòng nào đọc được.</p> : (
          <div className="kq__wrap">
            <table className="kq__t dh__t" aria-label="Kết quả review">
              <thead>
                <tr>
                  <th aria-label="Vào phiếu" />
                  <th className="n">STT</th>
                  <th>Mã nhập → Mã Master</th>
                  <th>Đèn</th>
                  <th className="n">Plan</th>
                  <th className="n">Tồn</th>
                  <th className="n">Đang về</th>
                  <th className="n">Giữ</th>
                  <th className="n">Khả dụng</th>
                  <th>SL đặt</th>
                  {kq.thang_ban.map((m) => <th key={m} className="n">{`Bán T${m}`}</th>)}
                  <th>Đặt lần trước</th>
                  <th>Lý do</th>
                  <th>Hãng</th>
                </tr>
              </thead>
              <tbody>
                {hien.map(({ x, tick, slChu, sl, lyDo }) => {
                  const moi = x.den === 'moi'
                  const lt = x.sku_id !== null ? kq.dat_lan_truoc[String(x.sku_id)] : undefined
                  const daChon = !moi && daReview !== null && x.stt_nhap.some((s) => s in daReview.chon)
                  return (
                    <tr key={x.khoa} className={`dh__r${x.den === 'du' && !tick ? ' is-mo' : ''}`}>
                      <td>
                        {!moi && (
                          <input type="checkbox" aria-label={`Đưa ${x.ma_nhap} vào phiếu`} checked={tick}
                                 onChange={(e) => doiSua(x.khoa, { tick: e.target.checked })} />
                        )}
                      </td>
                      <td className="n mono" data-vfx-tinh="">{x.stt}</td>
                      <td>
                        <div className="dh__ma">
                          <span>{x.ma_nhap}</span>
                          {x.model && x.model !== x.ma_nhap && <span className="dh__mm">→ <b data-vfx="ma">{x.model}</b></span>}
                          {x.gop > 1 && <span className="dh__nho">{`gộp ${x.gop} dòng`}</span>}
                          {x.roi_master && <span className="dh__nho">đã rời Master</span>}
                          {moi && x.goi_y.length > 0 && (
                            <select className="dh__goiy" aria-label={`Gợi ý cho ${x.ma_nhap}`} value=""
                                    onChange={(e) => { if (e.target.value) chonGoiY(x, Number(e.target.value)) }}>
                              <option value="">Chọn mã Master…</option>
                              {x.goi_y.map((g) => <option key={g.sku_id} value={g.sku_id}>{g.model}</option>)}
                            </select>
                          )}
                          {daChon && (
                            <button type="button" className="dh__bo" aria-label={`Bỏ chọn gợi ý cho ${x.ma_nhap}`}
                                    onClick={() => chonGoiY(x, null)}>Bỏ chọn</button>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className="dh__den">
                          <Pill tone={DEN[x.den].tone}>{DEN[x.den].label}</Pill>
                          {x.plan_cao && <Pill tone="warn">plan cao</Pill>}
                        </span>
                      </td>
                      <td className="n mono" data-vfx="so">{num(x.plan)}</td>
                      <td className="n mono" data-vfx="so">{moi ? '' : num(x.ton)}</td>
                      <td className="n mono" data-vfx="so">{moi ? '' : num(x.dang_ve)}</td>
                      <td className="n mono" data-vfx="so">{moi ? '' : num(x.giu)}</td>
                      <td className="n mono" data-vfx="so">{moi ? '' : num(x.kha_dung)}</td>
                      <td>
                        {moi ? <span className="dh__nho">check_ERP</span> : (
                          <input className={`dh__so mono${tick && !(sl > 0) ? ' is-bad' : ''}`}
                                 inputMode="decimal" aria-label={`SL đặt ${x.ma_nhap}`} value={slChu}
                                 onChange={(e) => doiSua(x.khoa, { sl: e.target.value })} />
                        )}
                      </td>
                      {x.ban.map((b, i) => <td key={i} className="n mono" data-vfx="so">{num(b)}</td>)}
                      {/* SL và ngày chung một nút chữ: lăn từng chữ số (kiểu ngày). */}
                      <td className="mono" data-vfx="ngay">{lt ? `${num(lt.sl)} · ${ngayNgan(lt.ngay)}` : ''}</td>
                      <td>
                        {!moi && (
                          <input className="dh__lydo" aria-label={`Lý do ${x.ma_nhap}`} maxLength={200}
                                 value={lyDo} onChange={(e) => doiSua(x.khoa, { ly_do: e.target.value })} />
                        )}
                      </td>
                      <td>{x.hang ?? ''}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {(cu || sai.length > 0) && (
          <div className="kq__act">
            {cu && <span className="dh__nho dh__cu">Danh sách đã đổi — bấm Đặt hàng lại trước khi Xuất.</span>}
            {sai.length > 0 && <ul className="dh__sai">{sai.map((s) => <li key={s}>{s}</li>)}</ul>}
          </div>
        )}
      </>
    )}

    {xuat.loi && <p className="dh__loi" role="alert">{xuat.loi}</p>}
    {xuat.files && dauTien && (
      <section className="dh__kq" aria-label="Kết quả xuất">
        <ul>
          {FILE.map(([k, ten]) => xuat.files![k] && (
            <li key={k}>
              <span className="dh__nho">{ten}</span>
              <b className="mono">{xuat.files![k]}</b>
              <button type="button" className="btn dh__btn" aria-label={`Mở ${xuat.files![k]}`}
                      onClick={() => void mo(xuat.files![k]!, 'file')}>Mở</button>
            </li>
          ))}
        </ul>
        <div className="dh__row">
          <button type="button" className="btn dh__btn" onClick={() => void mo(dauTien, 'thu_muc')}>Mở thư mục</button>
          <button type="button" className="btn dh__btn" title="Chỉ ẩn khỏi khung — file trong outputs/ và lịch sử vẫn giữ"
                  onClick={() => setXuat({ dang: false, files: null, loi: null })}>Xoá kết quả xuất</button>
        </div>
      </section>
    )}

    <section className="dh__ls" aria-label="Lịch sử đặt hàng">
      <div className="dh__row">
        <h3 className="dh__h">Lịch sử xuất</h3>
        {lichSu.length > 0 && (hoiXoa === 'tat_ca' ? (
          <span className="dh__hoi">
            <span>{`Xoá cả ${lichSu.length} lần khỏi lịch sử? File Excel vẫn giữ.`}</span>
            <button type="button" className="btn dh__btn dh__xoa" aria-label="Xác nhận xoá tất cả"
                    onClick={() => void xoaLan('tat_ca')}>Xoá</button>
            <button type="button" className="btn dh__btn" onClick={() => setHoiXoa(null)}>Không</button>
          </span>
        ) : (
          <button type="button" className="btn dh__btn" onClick={() => setHoiXoa('tat_ca')}>Xoá tất cả</button>
        ))}
      </div>
      {lsLoi && <p className="dh__loi">{lsLoi}</p>}
      {!lsLoi && lichSu.length === 0 && <p className="dh__nho">Chưa xuất lần nào.</p>}
      <ul>
        {lichSu.map((l) => (
          <li key={l.id}>
            <span data-vfx="ngay">
              {`${ngayNgan(l.ngay_phieu)} · plan T${l.thang_plan} · ${l.so_dong} dòng`
                + (l.so_moi ? ` · ${l.so_moi} mã mới` : '')}
            </span>
            {FILE.map(([k, ten]) => l.files[k] && (
              <button key={k} type="button" className="btn dh__btn" title={l.files[k]!}
                      onClick={() => void mo(l.files[k]!, 'file')}>{ten}</button>
            ))}
            {hoiXoa === l.id ? (
              <span className="dh__hoi">
                <span>Xoá lần này? File Excel vẫn giữ.</span>
                <button type="button" className="btn dh__btn dh__xoa" aria-label="Xác nhận xoá"
                        onClick={() => void xoaLan(l.id)}>Xoá</button>
                <button type="button" className="btn dh__btn" onClick={() => setHoiXoa(null)}>Không</button>
              </span>
            ) : (
              <button type="button" className="btn dh__btn" onClick={() => setHoiXoa(l.id)}>Xoá</button>
            )}
          </li>
        ))}
      </ul>
    </section>
    </div>
  )
}
