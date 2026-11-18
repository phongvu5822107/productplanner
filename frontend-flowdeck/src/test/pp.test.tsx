import {test,expect,vi} from 'vitest';
import {render,screen,fireEvent} from '@testing-library/react';
import Palette from '../components/Palette';
import Inspector from '../components/Inspector';
vi.mock('../services/api',()=>({flow:{checkClaude:vi.fn(async()=>({trang_thai:'chua_dang_nhap',chi_tiet:'Claude Code chưa đăng nhập.',phien_ban:null}))}}));
test('palette_co_nhom_product_planner',()=>{
  render(<Palette/>);expect(screen.getByText('Product Planner')).toBeVisible();
  for(const label of ['Clone Master Data','Xuất kết quả tra cứu','Bốc BOM','Tạo phiếu Đặt hàng','Tạo Việc','Đọc tồn kho / giá']) expect(screen.getByText(label)).toBeVisible();
});
test('inspector_pp_clone_co_o_force',()=>{
  const change=vi.fn();render(<Inspector node={{id:'a',position:{x:0,y:0},data:{type:'pp_clone',label:'Clone Master Data',config:{force:false}}}} onOpenSchedules={vi.fn()} onChange={change} onSetBranchOrder={vi.fn()} onDelete={vi.fn()} onClose={vi.fn()}/>);
  fireEvent.click(screen.getByLabelText('Clone lại dù file không đổi'));expect(change).toHaveBeenCalledWith(expect.objectContaining({config:{force:true}}));
});
test('kiem_tra_claude_hien_thong_bao_bom',async()=>{
  render(<Inspector node={{id:'c',position:{x:0,y:0},data:{type:'claude',label:'Claude',config:{}}}} onOpenSchedules={vi.fn()} onChange={vi.fn()} onSetBranchOrder={vi.fn()} onDelete={vi.fn()} onClose={vi.fn()}/>);
  fireEvent.click(screen.getByText('Kiểm tra'));expect(await screen.findByText('Claude Code chưa đăng nhập.')).toBeVisible();
});
test('start_nhac_bat_chay_nen_khi_chon_su_kien',()=>{
  render(<Inspector node={{id:'s',position:{x:0,y:0},data:{type:'start',label:'Bắt đầu',config:{onEvent:'clone_thay_doi'}}}} onOpenSchedules={vi.fn()} onChange={vi.fn()} onSetBranchOrder={vi.fn()} onDelete={vi.fn()} onClose={vi.fn()}/>);
  expect(screen.getByText(/Bật “chạy nền”/)).toBeVisible();expect(screen.getByText('Clone có thay đổi')).toBeInTheDocument();
});
