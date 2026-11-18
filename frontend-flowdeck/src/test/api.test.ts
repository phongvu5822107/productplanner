import {afterEach,expect,test,vi} from 'vitest'
import {subscribe} from '../services/api'
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers();sessionStorage.clear()})
test('poll chung, since tăng, đổi nhịp, huỷ đăng ký cuối dừng poll',async()=>{
  vi.useFakeTimers();let call=0
  const fetch=vi.fn(async()=>({ok:true,json:async()=>({next:++call,events:[{seq:call,loai:'log',du_lieu:{message:'xin chào',level:'out'}}],running:call===1?[{runId:'r'}]:[]})}))
  vi.stubGlobal('fetch',fetch);const log=vi.fn();const log2=vi.fn()
  const stop=subscribe({onLog:log});const stop2=subscribe({onLog:log2})
  await vi.advanceTimersByTimeAsync(0);expect(fetch).toHaveBeenCalledTimes(1);expect(log).toHaveBeenCalledTimes(1);expect(log2).toHaveBeenCalledTimes(1)
  await vi.advanceTimersByTimeAsync(400);expect(fetch).toHaveBeenCalledTimes(2)
  expect(JSON.parse((fetch.mock.calls[1] as unknown as [string,RequestInit])[1].body as string)).toEqual({since:1})
  stop();await vi.advanceTimersByTimeAsync(2000);expect(log2).toHaveBeenCalledTimes(3)
  stop2();await vi.advanceTimersByTimeAsync(5000);expect(fetch).toHaveBeenCalledTimes(3)
})
test('lỗi mạng không dừng vòng poll',async()=>{
  vi.useFakeTimers();const fetch=vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ok:true,json:async()=>({next:0,events:[],running:[]})});vi.stubGlobal('fetch',fetch)
  const stop=subscribe({});await vi.advanceTimersByTimeAsync(2001);expect(fetch).toHaveBeenCalledTimes(2);stop()
})

// Trang tải lại (chuyển app rồi quay về): module khởi tạo lại, sessionStorage còn nguyên.
type SuKien={seq:number;loai:string;du_lieu:Record<string,unknown>}
async function taiTrang(poll:{events:SuKien[];next:number;running:{runId:string}[]}){
  vi.resetModules();vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,json:async()=>poll})))
  const api=await import('../services/api')
  const got:string[]=[]
  const stop=api.subscribe({onLog:l=>got.push(`log:${l.message}`),onStatus:s=>got.push(`status:${s.nodeId}`),onInAppNotify:n=>got.push(`notify:${n.title}`),onDone:d=>got.push(`done:${d.runId}`),onHistoryNew:()=>got.push('history')})
  await vi.advanceTimersByTimeAsync(0);stop();return got
}
const cu:SuKien[]=[
  {seq:1,loai:'notify_inapp',du_lieu:{runId:'r1',title:'Cũ',message:''}},
  {seq:2,loai:'log',du_lieu:{runId:'r2',message:'r2 dòng 1',level:'out'}},
  {seq:3,loai:'log',du_lieu:{runId:'r1',message:'r1 xong',level:'info'}},
  {seq:4,loai:'done',du_lieu:{runId:'r1',status:'success'}},
]
test('tai_lai_trang_khong_phat_lai_thong_bao_cu',async()=>{
  vi.useFakeTimers()
  // Lần tải đầu của phiên: chưa xem gì nên nhận đủ (kể cả thông báo bắn lúc chưa mở FlowDeck).
  expect(await taiTrang({events:cu,next:4,running:[{runId:'r2'}]})).toEqual(['notify:Cũ','log:r2 dòng 1','log:r1 xong','done:r1'])
  // Tải lại: sự kiện đã xem không phát lại, trừ log/status của run ĐANG chạy; sự kiện mới thì phát.
  const moi:SuKien[]=[...cu,{seq:5,loai:'status',du_lieu:{runId:'r2',nodeId:'n',status:'running'}},{seq:6,loai:'notify_inapp',du_lieu:{runId:'r2',title:'Mới',message:''}}]
  expect(await taiTrang({events:moi,next:6,running:[{runId:'r2'}]})).toEqual(['log:r2 dòng 1','status:n','notify:Mới'])
  // Tải lại lần nữa, không có gì mới và không còn run nào chạy: im lặng.
  expect(await taiTrang({events:moi,next:6,running:[]})).toEqual([])
})
test('server_khoi_dong_lai_thi_coi_nhu_chua_xem',async()=>{
  vi.useFakeTimers()
  await taiTrang({events:cu,next:4,running:[]})
  // seq của server quay về nhỏ hơn mốc đã xem → bộ đếm mới, mọi sự kiện đều là mới.
  expect(await taiTrang({events:[{seq:1,loai:'notify_inapp',du_lieu:{title:'Sau khi mở lại',message:''}}],next:1,running:[]})).toEqual(['notify:Sau khi mở lại'])
})
