import {test,expect,vi,afterEach} from 'vitest';
import {render,screen,fireEvent,act,waitFor} from '@testing-library/react';
import App from '../App';
import type {NodeStatus} from '../services/types';
const mocked=vi.hoisted(()=>({legacy:false,done:undefined as ((d:{runId:string;status:string})=>void)|undefined,status:undefined as ((s:NodeStatus)=>void)|undefined,save:vi.fn(async()=>({id:'wf'}))}));
vi.mock('../services/api',()=>({flow:{
  listWorkflows:async()=>[{id:'wf',name:'Luồng thử',active:false,updated_at:''}],listSchedules:async()=>[],
  loadWorkflow:async()=>({id:'wf',name:'Luồng thử',active:true,nodes:[
    {id:'s',position:{x:0,y:0},type:'custom',data:{type:'start',label:'Bắt đầu test',config:{}}},
    ...(mocked.legacy ? [{id:'c',position:{x:200,y:0},type:'custom',data:{type:'pp_clone',label:'Clone cũ',config:{force:true}}}] : []),
  ],edges:[]}),
  saveWorkflow:mocked.save,runWorkflow:async()=>({runId:'run'}),stopWorkflow:vi.fn(async()=>({ok:true})),
  onRunning:()=>()=>{},onLog:()=>()=>{},onInAppNotify:()=>()=>{},onStatus:(f:typeof mocked.status)=>{mocked.status=f;return()=>{}},onDone:(f:typeof mocked.done)=>{mocked.done=f;return()=>{}},
}}));
afterEach(()=>{vi.useRealTimers();mocked.legacy=false;mocked.save.mockClear();sessionStorage.clear();localStorage.clear()});
async function open(){render(<App/>);fireEvent.click(screen.getByRole('button',{name:/📁 Workflow/}));fireEvent.click(await screen.findByText('Luồng thử'));await screen.findByDisplayValue('Luồng thử');}
test('mo_workflow_co_node_la_khong_trang',async()=>{
  mocked.legacy=true;
  await open();
  expect(await screen.findByText('Không còn hỗ trợ')).toBeInTheDocument();
  expect(screen.getByText('Bắt đầu test')).toBeInTheDocument();
  vi.useFakeTimers();
  fireEvent.change(screen.getByDisplayValue('Luồng thử'),{target:{value:'Giữ node cũ'}});
  await act(async()=>{await vi.advanceTimersByTimeAsync(1200)});
  expect(mocked.save).toHaveBeenCalledWith(expect.objectContaining({nodes:[
    expect.objectContaining({id:'s'}),
    expect.objectContaining({id:'c',data:expect.objectContaining({type:'pp_clone',config:{force:true}})}),
  ]}));
});
test('bam_chay_doi_thanh_dung_roi_ve_lai',async()=>{
  await open();fireEvent.click(screen.getByRole('button',{name:'▶ Chạy'}));await screen.findByRole('button',{name:'⏹ Dừng'});
  await act(async()=>mocked.done?.({runId:'run',status:'success'}));expect(screen.getByRole('button',{name:'▶ Chạy'})).toBeVisible();
});
test('node_sang_theo_status',async()=>{
  await open();await act(async()=>mocked.status?.({runId:'run',nodeId:'s',status:'running'}));
  await waitFor(()=>expect(document.querySelector('.fd-status-running')).not.toBeNull());
});
test('tu_luu_sau_khi_doi',async()=>{
  await open();vi.useFakeTimers();fireEvent.change(screen.getByDisplayValue('Luồng thử'),{target:{value:'Đã đổi tên'}});
  await act(async()=>{await vi.advanceTimersByTimeAsync(1200)});expect(mocked.save).toHaveBeenCalledTimes(1);
  expect(mocked.save).toHaveBeenCalledWith(expect.objectContaining({name:'Đã đổi tên'}));
});
test('ctrl_z_hoan_tac_them_node',async()=>{
  await open();const wrap=document.querySelector('.fd-canvas-wrap')!;
  fireEvent.drop(wrap,{clientX:300,clientY:200,dataTransfer:{getData:()=> 'delay'}});
  await act(async()=>{});expect(document.querySelectorAll('.fd-node').length).toBe(2);
  fireEvent.keyDown(window,{key:'z',ctrlKey:true});await act(async()=>{});expect(document.querySelectorAll('.fd-node').length).toBe(1);
});
test('tu_luu_khong_gui_co_chay_nen',async()=>{
  // Cờ "chạy nền" do bảng Workflow đặt; bản đang mở trên canvas có thể đã cũ nên không được gửi kèm.
  await open();vi.useFakeTimers();fireEvent.change(screen.getByDisplayValue('Luồng thử'),{target:{value:'Tên khác'}});
  await act(async()=>{await vi.advanceTimersByTimeAsync(1200)});expect(mocked.save).toHaveBeenCalledTimes(1);
  expect((mocked.save.mock.calls[0] as unknown[])[0]).not.toHaveProperty('active');
});
