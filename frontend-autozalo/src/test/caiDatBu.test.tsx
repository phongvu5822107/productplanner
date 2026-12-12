import {test,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,within,waitFor} from '@testing-library/react';
import App from '../App';
import {giaApi,CAI_DAT,trangThai} from './giaApi';
afterEach(()=>{vi.unstubAllGlobals();sessionStorage.clear()});

/** P5: Cài đặt — công tắc Tự bù tin lỡ (`bu.bat`), mốc bù, nút Xoá dữ liệu đồng bộ; chip Nhận tin báo lần bù gần nhất. */
const moCaiDat=async()=>{
 fireEvent.click(await screen.findByRole('button',{name:'Cài đặt'}));
 return screen.findByRole('dialog',{name:'Cài đặt AutoZalo'});
};
const TEN_BU='Tự bù tin lỡ khi nối lại tab';

test('cong_tac_bu_tat_khi_khong_luu_su_kien',async()=>{
 giaApi({autozalo_cai_dat_get:{...CAI_DAT,luu_su_kien:false}});render(<App/>);
 const hop=await moCaiDat();
 const sw=await within(hop).findByRole('switch',{name:TEN_BU});
 expect(sw).toBeDisabled();expect(sw).not.toBeChecked();
 expect(within(hop).getByText('Bật Lưu sự kiện trước')).toBeInTheDocument();
});

test('bat_bu_gui_dung_khoa',async()=>{
 const goi=giaApi({autozalo_cai_dat_set:(b:{khoa:string;gia_tri:unknown})=>
  ({...CAI_DAT,bu:{bat:b.khoa==='bu.bat'&&b.gia_tri===true,moc:{'510_1':'7161991069879535951'}}})});
 render(<App/>);
 const hop=await moCaiDat();
 const sw=await within(hop).findByRole('switch',{name:TEN_BU});
 expect(sw).toBeEnabled();expect(sw).not.toBeChecked();
 expect(within(hop).queryByText('Bật Lưu sự kiện trước')).toBeNull();
 expect(within(hop).getByText('chưa có')).toBeInTheDocument();
 fireEvent.click(sw);
 await waitFor(()=>expect(goi.find(g=>g.ten==='autozalo_cai_dat_set')?.body).toEqual({khoa:'bu.bat',gia_tri:true}));
 await waitFor(()=>expect(within(hop).getByRole('switch',{name:TEN_BU})).toBeChecked());
 expect(within(hop).getByText('510_1: 7161991069879535951')).toBeInTheDocument();
});

test('xoa_dong_bo_bam_hai_lan',async()=>{
 const goi=giaApi({autozalo_dong_bo_xoa:{ok:true,da_xoa:{lan:2,hoi_thoai:3,tin:4}}});render(<App/>);
 const hop=await moCaiDat();
 fireEvent.click(await within(hop).findByRole('button',{name:'Xoá dữ liệu đồng bộ'}));
 const lanHai=within(hop).getByRole('button',{name:'Bấm lần nữa để xoá'});
 expect(goi.some(g=>g.ten==='autozalo_dong_bo_xoa')).toBe(false);
 fireEvent.click(lanHai);
 await waitFor(()=>expect(goi.filter(g=>g.ten==='autozalo_dong_bo_xoa')).toHaveLength(1));
 expect(await within(hop).findByText('Đã xoá 2 lần đồng bộ, 3 hội thoại, 4 tin')).toBeInTheDocument();
 expect(within(hop).getByRole('button',{name:'Xoá dữ liệu đồng bộ'})).toBeInTheDocument();
});

test('chip_nhan_tin_bao_lan_bu_gan_nhat',async()=>{
 const bu={luc:1793845800000,tin:3,bay_to:1,trang:2,thieu:['511_1'],loi:null};
 giaApi({autozalo_trang_thai:trangThai('dang_nghe',{bu})});render(<App/>);
 const chip=await screen.findByText(/^Nhận tin ·/);
 await waitFor(()=>expect(chip.getAttribute('title')).toMatch(/^Bù tin lỡ gần nhất .+: tin 3, bày tỏ 1, trang 2, thiếu 511_1$/));
});
