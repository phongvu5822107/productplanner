import {test,expect,vi} from 'vitest';
import {render,screen,fireEvent} from '@testing-library/react';
import Palette from '../components/Palette';
import Inspector from '../components/Inspector';
vi.mock('../services/api',()=>({flow:{checkClaude:vi.fn(async()=>({trang_thai:'chua_dang_nhap',chi_tiet:'Claude Code chưa đăng nhập.',phien_ban:null}))}}));
test('palette_co_nhom_product_planner',()=>{
  render(<Palette/>);expect(screen.getByText('Product Planner')).toBeVisible();
  for(const label of ['Xuất kết quả tra cứu','Bốc BOM','Tạo phiếu Đặt hàng','Tạo Việc','Đọc tồn kho / giá']) expect(screen.getByText(label)).toBeVisible();
});
test('palette_khong_con_clone_master_data',()=>{
  render(<Palette/>);
  expect(screen.queryByText('Clone Master Data')).toBeNull();
});
test('kiem_tra_claude_hien_thong_bao_bom',async()=>{
  render(<Inspector node={{id:'c',position:{x:0,y:0},data:{type:'claude',label:'Claude',config:{}}}} onOpenSchedules={vi.fn()} onChange={vi.fn()} onSetBranchOrder={vi.fn()} onDelete={vi.fn()} onClose={vi.fn()}/>);
  fireEvent.click(screen.getByText('Kiểm tra'));expect(await screen.findByText('Claude Code chưa đăng nhập.')).toBeVisible();
});
test('start_nhac_bat_chay_nen_khi_chon_su_kien',()=>{
  render(<Inspector node={{id:'s',position:{x:0,y:0},data:{type:'start',label:'Bắt đầu',config:{onEvent:'clone_thay_doi'}}}} onOpenSchedules={vi.fn()} onChange={vi.fn()} onSetBranchOrder={vi.fn()} onDelete={vi.fn()} onClose={vi.fn()}/>);
  expect(screen.getByText(/Bật “chạy nền”/)).toBeVisible();expect(screen.getByText('Clone có thay đổi')).toBeInTheDocument();
});
