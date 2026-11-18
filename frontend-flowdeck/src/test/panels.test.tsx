import {test,expect,vi} from 'vitest';
import {render,screen,fireEvent} from '@testing-library/react';
import HistoryModal from '../components/HistoryModal';
import {ReactFlowProvider} from 'reactflow';
import CustomNode from '../nodes/CustomNode';
vi.mock('../services/api',()=>({flow:{onHistoryNew:()=>()=>{},listHistory:async()=>[{runId:'r',workflowName:'Bản ghi',status:'success'}],getHistory:async()=>({runId:'r',workflowName:'Bản ghi',logs:[{level:'out',message:'Dòng đã lưu'}]})}}));
test('lich_su_mo_xem_log',async()=>{
  render(<HistoryModal onClose={vi.fn()}/>);fireEvent.click(await screen.findByText('Bản ghi'));expect(await screen.findByText('Dòng đã lưu')).toBeVisible();
});
test('node_khong_ho_tro_hien_canh_bao',()=>{
  render(<ReactFlowProvider><CustomNode id="old" data={{type:'macro',label:'Cũ',config:{}}} selected={false} type="custom" zIndex={0} isConnectable dragging={false} xPos={0} yPos={0}/></ReactFlowProvider>);
  expect(screen.getByText('Không còn hỗ trợ')).toBeVisible();expect(screen.getByTitle('Xóa')).toBeVisible();expect(screen.queryByTitle('Chạy riêng node này')).toBeNull();
});
