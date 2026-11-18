import type {FlowNode,Workflow,WorkflowSummary,LogLine,RunSummary,Schedule,NodeStatus,Notification} from './types'
export class ApiError extends Error {constructor(message:string,public status:number){super(message)}}
export async function post<T>(name:string,payload:unknown={}):Promise<T>{
  const response=await fetch(`/api/${name}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
  const body=await response.json() as T & {error?:string}
  if(!response.ok||body?.error)throw new ApiError(body.error||`HTTP ${response.status}`,response.status)
  return body
}
type Id={id:string};type Ok={ok:boolean};type Run={runId:string}
export const flow={
  checkClaude:()=>post<{trang_thai:string;chi_tiet:string;phien_ban:string|null}>('bom_check'),
  listWorkflows:async()=>(await post<{items:WorkflowSummary[]}>('flow_wf_list')).items,
  loadWorkflow:(id:string)=>post<Workflow|null>('flow_wf_get',{id}),
  saveWorkflow:(workflow:Workflow)=>post<Id>('flow_wf_save',{workflow}),
  deleteWorkflow:(id:string)=>post<Ok>('flow_wf_delete',{id}),
  duplicateWorkflow:(id:string)=>post<Id>('flow_wf_duplicate',{id}),
  renameWorkflow:(id:string,name:string)=>post<Ok>('flow_wf_rename',{id,name}),
  setWorkflowActive:(id:string,active:boolean)=>post<Ok>('flow_wf_set_active',{id,active}),
  runWorkflowById:(id:string)=>post<Run>('flow_run_by_id',{id}),
  runWorkflow:(workflow:Workflow)=>post<Run>('flow_run',{workflow}),
  stopWorkflow:(runId:string)=>post<Ok>('flow_stop',{runId}),
  runNode:(node:FlowNode)=>post<Run>('flow_run_node',{node}),
  listHistory:async()=>(await post<{items:RunSummary[]}>('flow_history_list')).items,
  getHistory:(runId:string)=>post<(RunSummary&{logs:LogLine[]})|null>('flow_history_get',{runId}),
  clearHistory:()=>post<Ok>('flow_history_clear'),
  listSchedules:async()=>(await post<{items:Schedule[]}>('flow_schedule_list')).items,
  saveSchedule:(schedule:Schedule)=>post<Id>('flow_schedule_save',{schedule}),
  deleteSchedule:(id:string)=>post<Ok>('flow_schedule_delete',{id}),
  pickFile:async(filters?:{name:string;extensions:string[]}[])=>(await post<{path:string|null}>('flow_pick_file',{filters})).path,
  pickFolder:async()=>(await post<{path:string|null}>('flow_pick_folder')).path,
  getAutoStart:async()=>(await post<{enabled:boolean}>('flow_autostart_get')).enabled,
  setAutoStart:async(enabled:boolean)=>(await post<{enabled:boolean}>('flow_autostart_set',{enabled})).enabled,
  systemInfo:()=>post<{platform:string;version:string;ahk:string|null}>('flow_system_info'),
  exportWorkflow:async(id:string)=>{const r=await post<{file:string}>('flow_wf_export',{id});await post('open_export',r);return {ok:true,...r}},
  importWorkflow:async()=>{const path=await flow.pickFile([{name:'Workflow JSON',extensions:['json']}]);if(!path)return {ok:false};const r=await post<Id>('flow_wf_import',{path});const wf=await flow.loadWorkflow(r.id);return {ok:true,id:r.id,name:wf?.name}},
  onLog:(onLog:(v:LogLine)=>void)=>subscribe({onLog}),
  onStatus:(onStatus:(v:NodeStatus)=>void)=>subscribe({onStatus}),
  onDone:(onDone:(v:{runId:string;status:string})=>void)=>subscribe({onDone}),
  onHistoryNew:(onHistoryNew:()=>void)=>subscribe({onHistoryNew}),
  onRunning:(onRunning:(runs:Running[])=>void)=>subscribe({onRunning}),
  onInAppNotify:(onInAppNotify:(v:Notification)=>void)=>subscribe({onInAppNotify}),
}
export interface Running {runId:string;workflowId:string;workflowName:string}
export interface Handlers {onLog?(l:LogLine):void;onStatus?(s:NodeStatus):void;onDone?(d:{runId:string;status:string}):void;onHistoryNew?():void;onInAppNotify?(n:Notification):void;onRunning?(r:Running[]):void}
export const POLL_CHAY_MS=400,POLL_NGHI_MS=2000
const listeners=new Set<Handlers>();let timer:ReturnType<typeof setTimeout>|undefined;let since=0;let generation=0
// Mốc seq đã phát, giữ qua các lần tải lại trang trong cùng phiên cửa sổ (sessionStorage).
// Lần poll đầu của mỗi lần tải vẫn hỏi since = 0 để lấy lại log / trạng thái của run ĐANG chạy,
// nhưng sự kiện đã phát ở lần tải trước (thông báo trong app, log của run đã xong…) thì bỏ qua —
// không thì mỗi lần quay lại FlowDeck mọi thông báo cũ trong bộ đệm lại bật lên.
const KHOA_SEQ='fd.suKien.seq'
function docMoc():number{try{const n=Number(sessionStorage.getItem(KHOA_SEQ));return Number.isSafeInteger(n)&&n>0?n:0}catch{return 0}}
function luuMoc(n:number){try{sessionStorage.setItem(KHOA_SEQ,String(n))}catch{/* storage có thể bị tắt */}}
let dau=true;let moc=0
interface Poll {events:{seq:number;loai:string;du_lieu:unknown}[];next:number;running:{runId:string;workflowId:string;workflowName:string}[]}
async function poll(version:number){
  timer=undefined;let delay=POLL_NGHI_MS
  try{
    const r=await post<Poll>('flow_poll',{since});if(version!==generation)return
    since=r.next;delay=r.running.length?POLL_CHAY_MS:POLL_NGHI_MS
    if(r.next<moc)moc=0 // server đã khởi động lại: bộ đếm seq bắt đầu lại
    const dangChay=new Set(r.running.map(x=>x.runId))
    for(const h of listeners)h.onRunning?.(r.running)
    for(const e of r.events){
      if(dau&&e.seq<=moc){
        // Đã phát ở lần tải trang trước: chỉ phát lại log / trạng thái của run đang chạy.
        const runId=(e.du_lieu as {runId?:unknown}|null)?.runId
        if(!((e.loai==='log'||e.loai==='status')&&typeof runId==='string'&&dangChay.has(runId)))continue
      }
      for(const h of listeners){
        try{switch(e.loai){case 'log':h.onLog?.(e.du_lieu as LogLine);break;case 'status':h.onStatus?.(e.du_lieu as NodeStatus);break;case 'done':h.onDone?.(e.du_lieu as {runId:string;status:string});break;case 'history_new':h.onHistoryNew?.();break;case 'notify_inapp':h.onInAppNotify?.(e.du_lieu as Notification)}}catch(error){console.error('FlowDeck event handler',error)}
      }
    }
    dau=false;if(r.next>moc){moc=r.next;luuMoc(moc)}
  }catch{/* mất kết nối tạm thời: thử lại ở nhịp kế tiếp */}
  finally{if(listeners.size&&version===generation)timer=setTimeout(()=>void poll(version),delay)}
}
export function subscribe(h:Handlers):()=>void{
  const first=listeners.size===0;listeners.add(h)
  if(first){since=0;dau=true;moc=docMoc();const version=++generation;timer=setTimeout(()=>void poll(version),0)}
  return ()=>{listeners.delete(h);if(!listeners.size){generation++;if(timer!==undefined)clearTimeout(timer);timer=undefined;since=0}}
}
