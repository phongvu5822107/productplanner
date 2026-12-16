import {test,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent,within,waitFor} from '@testing-library/react';
import App from '../App';
import {giaApi,trangThai} from './giaApi';
afterEach(()=>{vi.unstubAllGlobals()});

/** P4: nút và khung "Cập nhật zca-js" (route autozalo_cap_nhat_lich_su / _kiem / autozalo_phieu_port). */
const MOC='7d514b9c1b761521d5763a391858efe64b291430';
const HEAD='1111111111111111111111111111111111111111';
const MOC_AZ={commit:MOC,phien_ban:'2.4.0+7d514b9'};
const LAN_KIEM={luc:1793845800000,gio:'2026-11-05T09:30:00',tu_dong:false,ok:true,loi:null,ngay_ok:'2026-11-05',moc:MOC,head:HEAD,
 so_file:3,npm:'2.4.1'};
const MOI_NHAT={moc:MOC,moc_phien_ban:'2.4.0+7d514b9',head:HEAD,head_luc:'2026-12-09T03:04:05Z',head_tieu_de:'feat(login): tiêu đề',
 npm:'2.4.1',khong_doi:false,
 commit:[{sha:'a'.repeat(40),luc:'2026-12-08T01:00:00Z',tieu_de:'fix: một'},{sha:'b'.repeat(40),luc:'2026-12-09T01:00:00Z',tieu_de:'feat: hai'}],
 tong_commit:2,
 file:[{duong:'src/zalo.ts',trang_thai:'đổi',anh_huong:'Lõi — ưu tiên: autozalo/phien.rs',uu_tien:true},
  {duong:'src/apis/login.ts',trang_thai:'đổi',anh_huong:'Hàm login (Chrome đảm nhiệm) → autozalo/phien.rs',uu_tien:false},
  {duong:'src/apis/sendLove.ts',trang_thai:'mới',anh_huong:'Hàm mới sendLove, chưa có trong danh mục',uu_tien:false}],
 cay_cat_bot:false,so_sanh:`https://github.com/RFS-ADRENO/zca-js/compare/602ff32...${HEAD}`,gio:'2026-11-05T09:30:00'};
const LICH_SU={moc:MOC_AZ,lan_kiem:LAN_KIEM,moi_nhat:MOI_NHAT,
 cac_lan:[{luc:1793845800000,gio:'2026-11-05T09:30:00',head:HEAD,head_luc:'2026-12-09T03:04:05Z',npm:'2.4.1',so_file:3}]};
const TOM_TAT={luc:1,gio:'2026-11-05T09:30:00',ok:true,tu_dong:true,loi:null,head:HEAD,so_file:3};

const moKhung=async()=>{
 fireEvent.click(await screen.findByRole('button',{name:/^Hàm zca-js/}));
 fireEvent.click(await screen.findByRole('button',{name:/^Cập nhật zca-js/}));
 return screen.findByRole('dialog',{name:'Cập nhật zca-js'});
};

test('nut_cap_nhat_bao_so_file_lech',async()=>{
 const ca:[Record<string,unknown>,string][]=[
  [{cap_nhat:TOM_TAT},'Cập nhật zca-js (3)'],
  [{cap_nhat:{...TOM_TAT,so_file:0}},'Cập nhật zca-js'],
  [{},'Cập nhật zca-js'],
 ];
 for(const [them,nhan] of ca){
  giaApi({autozalo_trang_thai:trangThai('dang_nghe',them)});
  const {unmount}=render(<App/>);
  await screen.findByText('zca-js 2.4.0+7d514b9');
  fireEvent.click(screen.getByRole('button',{name:/^Hàm zca-js/}));
  expect(screen.getByRole('button',{name:nhan})).toBeInTheDocument();
  unmount();
 }
});

test('khung_hien_moc_commit_va_file',async()=>{
 giaApi({autozalo_cap_nhat_lich_su:LICH_SU});render(<App/>);
 const hop=await moKhung();
 expect(await within(hop).findByText('7d514b9 · 2.4.0+7d514b9')).toBeInTheDocument();
 expect(within(hop).getByText('1111111 · 09/12/2026 · feat(login): tiêu đề')).toBeInTheDocument();
 expect(within(hop).getByText('2.4.1')).toBeInTheDocument();
 expect(within(hop).getByText('05/11/2026 09:30 · bấm tay · xong')).toBeInTheDocument();
 expect(within(hop).getByText('Commit mới (2)')).toBeInTheDocument();
 expect(within(hop).getByText('aaaaaaa')).toBeInTheDocument();
 const zalo=within(hop).getByText('src/zalo.ts').closest('tr')!;
 expect(zalo).toHaveClass('uu-tien');
 expect(within(zalo).getByText('Lõi — ưu tiên: autozalo/phien.rs')).toBeInTheDocument();
 expect(within(hop).getByText('src/apis/login.ts').closest('tr')).not.toHaveClass('uu-tien');
 expect(within(hop).getByText('Các lần kiểm có thay đổi (1)')).toBeInTheDocument();
 expect(within(hop).getByText('05/11/2026 09:30 · 1111111 · 3 file')).toBeInTheDocument();
 expect(within(hop).getByRole('button',{name:'Lập phiếu port'})).toBeEnabled();
});

test('kiem_tra_ngay_goi_route_roi_tai_lai',async()=>{
 let xong:(v:unknown)=>void=()=>{};
 const goi=giaApi({autozalo_cap_nhat_kiem:new Promise(r=>{xong=r})});
 render(<App/>);
 const hop=await moKhung();
 await within(hop).findByText('Chưa kiểm lần nào.');
 fireEvent.click(within(hop).getByRole('button',{name:'Kiểm tra ngay'}));
 expect(await within(hop).findByRole('button',{name:'Đang kiểm tra…'})).toBeDisabled();
 const soTrangThai=goi.filter(g=>g.ten==='autozalo_trang_thai').length;
 xong({...MOI_NHAT,khong_doi:false});
 await waitFor(()=>expect(goi.filter(g=>g.ten==='autozalo_cap_nhat_lich_su').length).toBe(2));
 expect(goi.filter(g=>g.ten==='autozalo_cap_nhat_kiem').length).toBe(1);
 await waitFor(()=>expect(goi.filter(g=>g.ten==='autozalo_trang_thai').length).toBeGreaterThan(soTrangThai));
 expect(await within(hop).findByRole('button',{name:'Kiểm tra ngay'})).toBeEnabled();
});

test('kiem_loi_hien_ly_do',async()=>{
 giaApi({autozalo_cap_nhat_kiem:{error:'GitHub đang giới hạn số lần gọi, thử lại sau'}});render(<App/>);
 const hop=await moKhung();
 fireEvent.click(await within(hop).findByRole('button',{name:'Kiểm tra ngay'}));
 expect(await within(hop).findByRole('alert')).toHaveTextContent('GitHub đang giới hạn số lần gọi, thử lại sau');
});

test('khong_doi_va_chua_kiem',async()=>{
 giaApi();
 const {unmount}=render(<App/>);
 let hop=await moKhung();
 expect(await within(hop).findByText('Chưa kiểm lần nào.')).toBeInTheDocument();
 expect(within(hop).getByText('chưa kiểm')).toBeInTheDocument();
 expect(within(hop).getByRole('button',{name:'Lập phiếu port'})).toBeDisabled();
 unmount();
 giaApi({autozalo_cap_nhat_lich_su:{moc:MOC_AZ,lan_kiem:{...LAN_KIEM,head:MOC,so_file:0,tu_dong:true},moi_nhat:null,cac_lan:[]}});
 render(<App/>);
 hop=await moKhung();
 expect(await within(hop).findByText('Không đổi — main vẫn ở mốc đã port.')).toBeInTheDocument();
 expect(within(hop).getByText('05/11/2026 09:30 · tự động · xong')).toBeInTheDocument();
 expect(within(hop).getByRole('button',{name:'Lập phiếu port'})).toBeDisabled();
});

test('lap_phieu_bao_duong_dan',async()=>{
 const goi=giaApi({autozalo_cap_nhat_lich_su:LICH_SU,autozalo_phieu_port:{ok:true,tep:'C:\\pp\\outputs\\autozalo_port_261105.md'}});
 render(<App/>);
 const hop=await moKhung();
 await within(hop).findByText('Commit mới (2)');
 fireEvent.click(within(hop).getByRole('button',{name:'Lập phiếu port'}));
 expect(await within(hop).findByRole('status')).toHaveTextContent('Đã lập phiếu: C:\\pp\\outputs\\autozalo_port_261105.md');
 expect(goi.filter(g=>g.ten==='autozalo_phieu_port').length).toBe(1);
});
