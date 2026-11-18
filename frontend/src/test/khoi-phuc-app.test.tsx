import {render,screen,waitFor,within} from '@testing-library/react'
import {test,expect} from 'vitest'
import {App} from '@/app/App'
import {capNhatTrangThai,docTrangThai} from '@/services/trangThai'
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
