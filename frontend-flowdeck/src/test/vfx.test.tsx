/** Hiệu ứng chuyển app (spec 2026-12-18): FlowDeck đánh dấu vai trò skeleton, không chạy số, báo sẵn sàng
 *  khi danh sách workflow nạp xong (và workflow khôi phục đã vẽ, nếu có). */
import {test,expect,vi,afterEach} from 'vitest';
import {render,screen,act,waitFor} from '@testing-library/react';
import App from '../App';
import {sanSang} from '@chung/chuyen-app';
import {luuTrangThai} from '../services/trangThai';

const m=vi.hoisted(()=>({tra:null as null|(()=>void)}));
vi.mock('@chung/chuyen-app',async(goc)=>({...await goc<typeof import('@chung/chuyen-app')>(),sanSang:vi.fn()}));
// jsdom không đo được node: coi như React Flow đã đo xong.
vi.mock('reactflow',async(goc)=>({...await goc<typeof import('reactflow')>(),useNodesInitialized:()=>true}));
vi.mock('../services/api',()=>({flow:{
  listWorkflows:async()=>[{id:'wf',name:'Luồng thử',active:false,updated_at:''}],listSchedules:async()=>[],
  loadWorkflow:()=>new Promise(r=>{m.tra=()=>r({id:'wf',name:'Luồng thử',active:true,
    nodes:[{id:'s',position:{x:0,y:0},type:'custom',data:{type:'start',label:'Bắt đầu test',config:{}}}],edges:[]})}),
  saveWorkflow:vi.fn(async()=>({id:'wf'})),runWorkflow:async()=>({runId:'run'}),stopWorkflow:vi.fn(async()=>({ok:true})),
  onRunning:()=>()=>{},onLog:()=>()=>{},onInAppNotify:()=>()=>{},onStatus:()=>()=>{},onDone:()=>()=>{},
}}));
afterEach(()=>{vi.mocked(sanSang).mockClear();sessionStorage.clear();localStorage.clear();m.tra=null});
const nghi=()=>act(async()=>{await new Promise(r=>setTimeout(r,30))});

test('vai_tro_skeleton',async()=>{
 render(<App/>);await nghi();
 for(const v of ['0','1','2','5'])expect(document.querySelectorAll(`[data-vfx-khoi="${v}"]`),`vai trò ${v}`).toHaveLength(1);
 expect(document.querySelector('header.fd-toolbar')).toHaveAttribute('data-vfx-khoi','0');
 expect(document.querySelector('aside.fd-palette')).toHaveAttribute('data-vfx-khoi','1');
 expect(document.querySelector('.fd-canvas-wrap')).toHaveAttribute('data-vfx-khoi','2');
 expect(screen.getByLabelText('Tên workflow')).toHaveAttribute('data-vfx-khoi','5');
 expect(document.querySelector('[data-vfx="so"]')).toBeNull();
});
test('san_sang_khi_danh_sach_nap_xong',async()=>{
 render(<App/>);
 await waitFor(()=>expect(sanSang).toHaveBeenCalledTimes(1));
 await nghi();expect(sanSang).toHaveBeenCalledTimes(1);
});
test('khoi_phuc_workflow_thi_san_sang_sau_khi_nap',async()=>{
 luuTrangThai({v:1,workflowId:'wf',viewport:{x:0,y:0,zoom:1},nodeChon:null,bang:null});
 render(<App/>);await nghi();
 expect(sanSang).not.toHaveBeenCalled();
 await act(async()=>{m.tra!()});
 await waitFor(()=>expect(sanSang).toHaveBeenCalledTimes(1));
 expect(document.querySelector('.fd-node')).toHaveAttribute('data-vfx-khoi','trong');
});
