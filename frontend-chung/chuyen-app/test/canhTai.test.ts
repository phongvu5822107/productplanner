import {test,expect,vi,beforeEach,afterEach} from 'vitest';
import {canhTai,CHO_APP,CHO_LAY_LAI,ID_BAO,KHOA_TAI_LAI} from '../canhTai';
import {ID_LOP,anGoc,hienGoc,taoLopPhu} from '../lopPhu';

const KHOA=KHOA_TAI_LAI+'planner';
let taiLai:ReturnType<typeof vi.fn<()=>void>>,lay:ReturnType<typeof vi.fn>;
/** Mỗi lần gọi canhTai gắn listener vào window: nhớ lại để tháo sau từng test. */
let gan:[string,EventListenerOrEventListenerObject,boolean|undefined][]=[];

beforeEach(()=>{
 vi.useFakeTimers();taiLai=vi.fn<()=>void>();lay=vi.fn(async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}));vi.stubGlobal('fetch',lay);
 const them=window.addEventListener.bind(window);
 vi.spyOn(window,'addEventListener').mockImplementation(((t:string,f:EventListener,o?:boolean)=>{gan.push([t,f,o]);them(t,f,o)}) as typeof window.addEventListener);
 document.head.innerHTML='<script type="module" src="./assets/index-a.js"></script><link rel="modulepreload" href="./assets/react-b.js"><link rel="stylesheet" href="./assets/index-c.css">';
 document.body.innerHTML='<div id="root"></div>';
});
afterEach(()=>{
 vi.restoreAllMocks();for(const [t,f,o] of gan)window.removeEventListener(t,f,o);gan=[];
 vi.useRealTimers();vi.unstubAllGlobals();sessionStorage.clear();document.head.innerHTML='';document.body.innerHTML='';
 hienGoc();document.documentElement.removeAttribute('data-theme');document.documentElement.style.backgroundColor='';delete (document as {readyState?:unknown}).readyState;
});

const js=()=>document.head.querySelector('script')!,css=()=>document.head.querySelector('link[rel=stylesheet]')!;
const hong=(e:Element)=>e.dispatchEvent(new Event('error'));
const bao=()=>document.getElementById(ID_BAO);
const cho=(ms=0)=>vi.advanceTimersByTimeAsync(ms);
const veApp=()=>document.getElementById('root')!.append(document.createElement('main'));
const mo=(app:Parameters<typeof canhTai>[0]='planner')=>canhTai(app,window,taiLai);

test('js_hong_thi_lay_lai_moi_file_roi_tai_lai_mot_lan',async()=>{
 mo();hong(js());await cho();
 expect(lay.mock.calls.map(c=>[new URL(c[0] as string).pathname,c[1]])).toEqual([
  ['/assets/index-a.js',{cache:'reload'}],['/assets/react-b.js',{cache:'reload'}],['/assets/index-c.css',{cache:'reload'}]]);
 expect(taiLai).toHaveBeenCalledTimes(1);expect(sessionStorage.getItem(KHOA)).toBe('1');expect(bao()).toBeNull();
});
test('js_va_css_cung_hong_van_chi_tai_lai_mot_lan',async()=>{
 mo();hong(css());hong(js());await cho();expect(lay).toHaveBeenCalledTimes(3);expect(taiLai).toHaveBeenCalledTimes(1);
});
test('da_tu_tai_lai_mot_lan_ma_van_hong_thi_bao',async()=>{
 sessionStorage.setItem(KHOA,'1');mo();hong(js());await cho();
 expect(taiLai).not.toHaveBeenCalled();expect(lay).not.toHaveBeenCalled();
 const b=bao()!;expect(b.getAttribute('role')).toBe('alert');expect(b.textContent).toContain('Không tải được Product Planner');
 expect(b.textContent).toContain('Bấm Tải lại. Nếu vẫn lỗi, thoát hẳn app rồi mở lại.');expect(b.querySelector('button')!.textContent).toBe('Tải lại');
});
test('khong_lay_lai_du_file_thi_bao',async()=>{
 lay.mockImplementation(async(u:string)=>({ok:!u.endsWith('.css'),arrayBuffer:async()=>new ArrayBuffer(1)}));
 mo();hong(js());await cho();expect(taiLai).not.toHaveBeenCalled();expect(bao()).not.toBeNull();expect(sessionStorage.getItem(KHOA)).toBeNull();
});
test('mat_ket_noi_thi_bao',async()=>{
 lay.mockRejectedValue(new TypeError('Failed to fetch'));mo('autozalo');hong(js());await cho();
 expect(taiLai).not.toHaveBeenCalled();expect(bao()!.textContent).toContain('Không tải được AutoZalo');
});
test('lay_lai_qua_5_giay_thi_bao_va_khong_tai_lai_nua',async()=>{
 let xong!:(v:unknown)=>void;lay.mockImplementation(()=>new Promise(r=>{xong=r}));
 mo();hong(js());await cho(CHO_LAY_LAI-1);expect(bao()).toBeNull();await cho(1);expect(bao()).not.toBeNull();
 xong({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)});await cho(100);expect(taiLai).not.toHaveBeenCalled();
});
test('session_storage_khong_dung_duoc_thi_bao',async()=>{
 vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('chan')});
 mo();hong(js());await cho();expect(taiLai).not.toHaveBeenCalled();expect(bao()).not.toBeNull();
});
test('root_rong_10_giay_thi_bao_tai_lau_va_tu_go_khi_app_len',async()=>{
 mo('flowdeck');await cho(CHO_APP-1);expect(bao()).toBeNull();await cho(1);
 expect(bao()!.textContent).toContain('FlowDeck tải lâu hơn bình thường');
 veApp();await cho(100);expect(bao()).toBeNull();expect(taiLai).not.toHaveBeenCalled();
});
test('app_len_dung_han_thi_khong_bao',async()=>{
 mo();await cho(500);veApp();await cho(CHO_APP);expect(bao()).toBeNull();
});
test('cua_so_an_app_da_len_thi_khong_bao',async()=>{
 vi.stubGlobal('requestAnimationFrame',()=>0);mo();veApp();await cho(CHO_APP);expect(bao()).toBeNull();
});
test('chi_css_hong_ma_app_da_ve_thi_van_chua',async()=>{
 // Vite: JS vẫn chạy khi CSS hỏng, app vẽ trần trụi. Trang có nội dung nhưng chưa lành.
 mo();veApp();hong(css());await cho();expect(taiLai).toHaveBeenCalledTimes(1);
});
test('css_van_hong_sau_khi_tai_lai_thi_giu_bao_va_co',async()=>{
 Object.defineProperty(document,'readyState',{configurable:true,value:'interactive'});
 sessionStorage.setItem(KHOA,'1');mo();hong(css());veApp();await cho(100);
 Object.defineProperty(document,'readyState',{configurable:true,value:'complete'});window.dispatchEvent(new Event('load'));await cho(CHO_APP);
 expect(bao()).not.toBeNull();expect(sessionStorage.getItem(KHOA)).toBe('1');expect(taiLai).not.toHaveBeenCalled();
});
test('app_len_truoc_khi_css_hong_van_giu_co_nen_khong_lap',async()=>{
 // Cờ chỉ xoá khi trang đã nạp xong (load): app lên trước rồi CSS mới báo hỏng thì vẫn biết là đã tự tải lại một lần.
 Object.defineProperty(document,'readyState',{configurable:true,value:'interactive'});
 sessionStorage.setItem(KHOA,'1');mo();veApp();await cho(100);expect(sessionStorage.getItem(KHOA)).toBe('1');
 hong(css());await cho();expect(taiLai).not.toHaveBeenCalled();expect(bao()).not.toBeNull();
});
test('app_len_va_trang_nap_xong_thi_xoa_co_va_thoi_canh',async()=>{
 Object.defineProperty(document,'readyState',{configurable:true,value:'interactive'});
 sessionStorage.setItem(KHOA,'1');mo();veApp();await cho(100);
 Object.defineProperty(document,'readyState',{configurable:true,value:'complete'});window.dispatchEvent(new Event('load'));
 expect(sessionStorage.getItem(KHOA)).toBeNull();
 hong(js());await cho(CHO_APP);expect(lay).not.toHaveBeenCalled();expect(bao()).toBeNull();
});
test('co_cua_app_nay_khong_dung_cho_app_khac',async()=>{
 sessionStorage.setItem(KHOA_TAI_LAI+'flowdeck','1');mo();hong(js());await cho();expect(taiLai).toHaveBeenCalledTimes(1);
});
test('loi_ngoai_file_cua_app_bo_qua',async()=>{
 const tk=document.createElement('link');tk.rel='stylesheet';tk.href='./designs/kinh.css';
 const anh=document.createElement('img');anh.src='./assets/a.png';document.head.append(tk);document.body.append(anh);
 mo();hong(tk);hong(anh);window.dispatchEvent(new ErrorEvent('error',{message:'x is not defined'}));await cho();
 expect(lay).not.toHaveBeenCalled();expect(bao()).toBeNull();
});
test('hien_bao_thi_go_lop_phu_chuyen_app',async()=>{
 sessionStorage.setItem(KHOA,'1');taoLopPhu();anGoc();mo();hong(js());await cho();
 expect(document.getElementById(ID_LOP)).toBeNull();expect(document.documentElement.hasAttribute('data-vfx')).toBe(false);expect(bao()).not.toBeNull();
});
test('file_hong_thi_dat_nen_trang_ngay_theo_nen_da_chon',()=>{
 // CSS vừa hỏng là trình duyệt vẽ ngay, trước cả lớp phủ ở đầu <body>: không đặt nền thì chớp một khung trắng.
 document.documentElement.dataset.theme='dark';mo();expect(document.documentElement.style.backgroundColor).toBe('');
 hong(css());expect(document.documentElement.style.backgroundColor).toBe('rgb(20, 22, 26)');
});
test('nut_tai_lai_xoa_co_roi_tai_lai',async()=>{
 sessionStorage.setItem(KHOA,'1');mo();hong(js());await cho();
 (bao()!.querySelector('button') as HTMLButtonElement).click();expect(sessionStorage.getItem(KHOA)).toBeNull();expect(taiLai).toHaveBeenCalledTimes(1);
});
test('mau_bao_theo_nen',async()=>{
 sessionStorage.setItem(KHOA,'1');document.documentElement.dataset.theme='dark';mo();hong(js());await cho();const toi=bao()!.style.backgroundColor;
 bao()!.remove();document.documentElement.dataset.theme='light';mo();hong(js());await cho();expect(bao()!.style.backgroundColor).not.toBe(toi);
});
