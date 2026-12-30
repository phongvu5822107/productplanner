import {render,screen,waitFor,within} from '@testing-library/react'
import {test,expect} from 'vitest'
import {App} from '@/app/App'
import {capNhatTrangThai,docTrangThai,khoiPhucCuon,luuCuon} from '@/services/trangThai'
import {installServer} from './server'

test('card_sku_da_mat_bo_qua',async()=>{
 const srv=installServer();srv.fail('product','Không còn mã này',404)
 capNhatTrangThai({cardSku:'99999'})
 render(<App/>);await screen.findByRole('button',{name:/^Clone$/i})
 await waitFor(()=>expect(srv.names()).toContain('product'))
 expect(screen.queryByRole('dialog')).toBeNull();expect(docTrangThai()?.cardSku).toBeNull()
})

test('khoi_phuc_card_va_noi_dung_bom_sau_khi_quay_lai',async()=>{
 const srv=installServer();capNhatTrangThai({cardSku:'1',khung:'bom',bom:'MCB 3P 20A\t4'})
 render(<App/>);await screen.findByRole('button',{name:/^Clone$/i})
 expect(await screen.findByRole('dialog')).toBeInTheDocument();expect(srv.last('product')).toEqual({sku_id:1})
 expect(screen.getByLabelText('Danh sách BOM')).toHaveValue('MCB 3P 20A\t4')
 expect(within(screen.getByRole('navigation',{name:'Chuyển khung'})).getByRole('button',{name:/BOM/})).toHaveAttribute('aria-current','true')
})

test('cuon_giu_dung_cho_khi_lop_phu_dung_truoc_root',()=>{
 // Quay lại từ app khác: lớp phủ của hiệu ứng chuyển app nằm trước #root trong lúc vị trí cuộn được khôi phục.
 const goc=document.createElement('div');goc.id='root';goc.innerHTML='<div></div><div><section></section></div>';document.body.append(goc)
 const vung=goc.querySelector('section')!;vung.scrollTop=40;luuCuon()
 expect(Object.keys(docTrangThai()!.cuon)).toEqual(['#root > div:nth-child(2) > section:nth-child(1)'])
 vung.scrollTop=0;const lop=document.createElement('div');document.body.prepend(lop)
 khoiPhucCuon();expect(vung.scrollTop).toBe(40)
 lop.remove();goc.remove()
})
