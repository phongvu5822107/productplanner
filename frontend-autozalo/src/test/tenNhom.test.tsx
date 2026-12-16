import {test,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,within} from '@testing-library/react';
import App from '../App';
import {BangTenNhom} from '../components/BangTenNhom';
import {az} from '../services/api';
import {LO_TEN_NHOM,docTenNhom,layTenNhom,tenHienThi} from '../services/tenNhom';
import type {TenNhom} from '../services/types';
import {giaApi} from './giaApi';
afterEach(()=>{vi.unstubAllGlobals();sessionStorage.clear()});

const NHOM=[{thread_id:'1001',so_tin:5},{thread_id:'1002',so_tin:3},{thread_id:'1003',so_tin:1}];
const luuQuaApi=(m:TenNhom)=>az.uiSettingsSet({'ui.azTenNhom':m}).then(()=>{});
type GoiNhom={tham_so:{groupId:string[]}};
const traDu=(b:GoiNhom,ten=(id:string)=>`N${id}`)=>({ok:true,ket_qua:{gridInfoMap:Object.fromEntries(b.tham_so.groupId.map(id=>[id,{name:ten(id)}]))}});

test('lay_ten_goi_getGroupInfo_chi_nhom_thieu_ten_va_luu',async()=>{
 const goi=giaApi({autozalo_goi:{ok:true,ket_qua:{gridInfoMap:{'1002':{name:'Nhóm B'}}}},ui_settings_set:(b:{values:unknown})=>b});
 render(<BangTenNhom nhom={NHOM} map={{'1001':{ten:'Nhóm A',luc:1}}} dangNhap onLuu={luuQuaApi}/>);
 fireEvent.click(screen.getByRole('button',{name:'Lấy tên nhóm từ Zalo'}));
 expect(await screen.findByText('Đã điền 1/2 tên')).toBeInTheDocument();
 expect(goi.find(g=>g.ten==='autozalo_goi')?.body).toEqual({ham:'getGroupInfo',tham_so:{groupId:['1002','1003']}});
 const luu=goi.find(g=>g.ten==='ui_settings_set')?.body as {values:{'ui.azTenNhom':TenNhom}};
 expect(luu.values['ui.azTenNhom']).toMatchObject({'1001':{ten:'Nhóm A'},'1002':{ten:'Nhóm B'}});
 expect(luu.values['ui.azTenNhom']['1003']).toBeUndefined();
});

test('chia_lo_50',async()=>{
 const ids=Array.from({length:120},(_,i)=>String(5000+i));
 const goi=giaApi({autozalo_goi:(b:GoiNhom)=>traDu(b)});
 const r=await layTenNhom(ids,{},7);
 expect(LO_TEN_NHOM).toBe(50);
 expect(goi.filter(g=>g.ten==='autozalo_goi').map(g=>(g.body as GoiNhom).tham_so.groupId.length)).toEqual([50,50,20]);
 expect([r.dien,r.tong]).toEqual([120,120]);expect(r.map['5119']).toEqual({ten:'N5119',luc:7});
});

test('lo_loi_bo_qua_moi_lo_loi_thi_nem_loi_lo_dau',async()=>{
 const ids=Array.from({length:60},(_,i)=>String(5000+i));
 let lan=0;
 giaApi({autozalo_goi:(b:GoiNhom)=>{lan++;return lan===1?{error:'Zalo lỗi 1'}:traDu(b)}});
 const r=await layTenNhom(ids,{},1);expect([r.dien,r.tong]).toEqual([10,60]);
 lan=0;giaApi({autozalo_goi:()=>{lan++;return {error:`Zalo lỗi ${lan}`}}});
 await expect(layTenNhom(ids,{},1)).rejects.toThrow('Zalo lỗi 1');
});

test('gioi_han_tan_suat_thi_cho_roi_thu_lai_ten_cat_khoang_trang',async()=>{
 let lan=0;
 const goi=giaApi({autozalo_goi:(b:GoiNhom)=>{lan++;return lan===1?{error:'Giới hạn tần suất: chờ 5 ms',cho_ms:5}:traDu(b,()=>'  Nhóm B  ')}});
 const r=await layTenNhom(['1002'],{},3);
 expect(goi.filter(g=>g.ten==='autozalo_goi')).toHaveLength(2);expect(r.map).toEqual({'1002':{ten:'Nhóm B',luc:3}});
});

test('lay_lai_tat_ca_goi_moi_nhom',async()=>{
 const goi=giaApi({autozalo_goi:{ok:true,ket_qua:{gridInfoMap:{'1001':{name:'Nhóm A mới'}}}},ui_settings_set:(b:{values:unknown})=>b});
 render(<BangTenNhom nhom={NHOM} map={{'1001':{ten:'Nhóm A',luc:1}}} dangNhap onLuu={luuQuaApi}/>);
 fireEvent.click(screen.getByRole('button',{name:'Lấy lại tất cả'}));
 expect(await screen.findByText('Đã điền 1/3 tên')).toBeInTheDocument();
 expect(goi.find(g=>g.ten==='autozalo_goi')?.body).toEqual({ham:'getGroupInfo',tham_so:{groupId:['1001','1002','1003']}});
});

test('khoa_khi_chua_dang_nhap',()=>{
 render(<BangTenNhom nhom={NHOM} map={{}} dangNhap={false} onLuu={async()=>{}}/>);
 expect(screen.getByRole('button',{name:'Lấy tên nhóm từ Zalo'})).toBeDisabled();
 expect(screen.getByRole('button',{name:'Lấy lại tất cả'})).toBeDisabled();
 expect(screen.getByText('Cần kết nối và đăng nhập Zalo')).toBeInTheDocument();
});

test('doc_ten_nhom_bo_muc_sai_va_bang_hien_chua_co',()=>{
 expect(docTenNhom({'ui.azTenNhom':{'1001':{ten:'A',luc:1},x1:{ten:'B',luc:1},'1002':{ten:'',luc:1},'1003':{ten:'C'},'1004':'D',
  '1005':{ten:'E',luc:1.5}}})).toEqual({'1001':{ten:'A',luc:1}});
 expect(docTenNhom({})).toEqual({});expect(docTenNhom({'ui.azTenNhom':[1]})).toEqual({});
 expect(tenHienThi('1001',{'1001':{ten:'A',luc:1}})).toBe('A');expect(tenHienThi('1002',{})).toBe('1002');
 render(<BangTenNhom nhom={NHOM} map={{'1001':{ten:'Nhóm A',luc:1}}} dangNhap onLuu={async()=>{}}/>);
 const bang=screen.getByRole('table',{name:'Tên nhóm'});
 expect(within(bang).getAllByRole('columnheader').map(c=>c.textContent)).toEqual(['Group ID','Tên nhóm','Tin nhận','Lấy lúc']);
 expect(within(bang).getAllByText('chưa có')).toHaveLength(2);
});

test('cai_dat_co_muc_ten_nhom_luu_roi_dashboard_doi_ten',async()=>{
 const goi=giaApi({autozalo_goi:{ok:true,ket_qua:{gridInfoMap:{'1002':{name:'Nhóm B'}}}},ui_settings_set:(b:{values:unknown})=>b});
 render(<App/>);
 fireEvent.click(await screen.findByRole('button',{name:'Cài đặt'}));
 const hop=await screen.findByRole('dialog',{name:'Cài đặt AutoZalo'});
 const bang=await within(hop).findByRole('table',{name:'Tên nhóm'});
 fireEvent.click(within(hop).getByRole('button',{name:'Lấy tên nhóm từ Zalo'}));
 expect(await within(hop).findByText('Đã điền 1/2 tên')).toBeInTheDocument();
 expect(goi.find(g=>g.ten==='ui_settings_set')?.body).toMatchObject({values:{'ui.azTenNhom':{'1002':{ten:'Nhóm B'}}}});
 expect(await within(bang).findByText('Nhóm B')).toBeInTheDocument();
 expect(within(screen.getByRole('table',{name:'Top 3 nhóm'})).getByText('Nhóm B')).toBeInTheDocument();
});

test('dashboard_dung_ten_trong_map',async()=>{
 giaApi({ui_settings:{values:{'ui.azTenNhom':{'1002':{ten:'Nhóm B',luc:1}}}}});render(<App/>);
 const bang=await screen.findByRole('table',{name:'Top 3 nhóm'});
 expect(await within(bang).findByText('Nhóm B')).toBeInTheDocument();expect(within(bang).getByText('1001')).toBeInTheDocument();
});
