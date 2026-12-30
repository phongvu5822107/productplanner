import {test,expect,vi,beforeEach,afterEach} from 'vitest';
import {truocKhiTai} from '../truocKhiTai';
import {ghiNoi} from '../noi';
import {ID_LOP,hienGoc} from '../lopPhu';
import {KHOA_SKELETON,macDinh} from '../skeleton';
import type {CuaSoVfx} from '../kieu';

let m:typeof import('../canhIn');
const T0=10_000;
const goc=Element.prototype as unknown as {animate?:unknown};
const svgGoc=SVGElement.prototype as unknown as {getTotalLength?:()=>number};
let animate:ReturnType<typeof vi.fn>;
const hep=((q:string)=>({matches:q==='(max-width: 700px)',media:q})) as unknown as typeof window.matchMedia;

beforeEach(async()=>{
 vi.useFakeTimers();vi.setSystemTime(T0);
 animate=vi.fn(()=>({cancel:vi.fn(),finished:Promise.resolve()}));goc.animate=animate;svgGoc.getTotalLength=()=>40;
 document.body.innerHTML='<div id="root"><header data-vfx-khoi="0">x</header><button><span data-vfx-icon-goc></span></button></div>';
 vi.resetModules();m=await import('../canhIn');
});
afterEach(()=>{vi.useRealTimers();delete goc.animate;delete svgGoc.getTotalLength;document.body.innerHTML='';hienGoc();
 sessionStorage.clear();localStorage.clear();delete (window as CuaSoVfx).__ppVfx;delete (window as {matchMedia?:unknown}).matchMedia;vi.restoreAllMocks()});

/** Trang planner vừa được chuyển tới từ flowdeck lúc T0. */
function moTrang(){
 ghiNoi({tu:'flowdeck',den:'planner',t0:T0,khoi:macDinh('planner'),mau:{nen:'#101010',khoi:'#202020',khoiTrong:'#303030'}});
 truocKhiTai('planner');m.khoiDong('planner');
}
const lop=()=>document.getElementById(ID_LOP);
const root=()=>document.getElementById('root')!;
const bay=()=>document.querySelector(`#${ID_LOP} [data-vfx-lop="bay"]`);
const goiTren=(el:unknown)=>animate.mock.contexts.flatMap((c,i)=>c===el?[{kf:animate.mock.calls[i]![0] as Record<string,unknown>[],opt:animate.mock.calls[i]![1] as KeyframeAnimationOptions}]:[]);
/** Cảnh in đã bắt đầu: nét icon mới (path/rect trong svg) đã được animate. */
const daChay=()=>animate.mock.contexts.some(c=>c instanceof SVGElement&&!(c instanceof SVGSVGElement));

test('cho_thi_nhap_nhay_va_inert',()=>{
 moTrang();
 expect(root().hasAttribute('inert')).toBe(true);expect(root().getAttribute('aria-busy')).toBe('true');
 const k=document.querySelector(`#${ID_LOP} [data-vfx-lop="khung-tron"]`);
 expect(goiTren(k)[0]).toMatchObject({kf:[{opacity:1},{opacity:.62},{opacity:1}],opt:{duration:900,iterations:Infinity}});
});
test('chua_san_sang_luc_con_620_thi_bo',()=>{
 moTrang();vi.advanceTimersByTime(2379);expect(lop()).not.toBeNull();
 vi.advanceTimersByTime(1);
 expect(lop()).toBeNull();expect(document.documentElement.hasAttribute('data-vfx')).toBe(false);expect(root().hasAttribute('inert')).toBe(false);
});
test('root_con_rong_thi_giu_lop_qua_ca_hai_moc_go',async()=>{
 const noiDung=[...root().children];root().replaceChildren();moTrang();
 await vi.advanceTimersByTimeAsync(2380);expect(lop()).not.toBeNull();
 await vi.advanceTimersByTimeAsync(1120);expect(lop()).not.toBeNull();expect(document.documentElement.dataset.vfx).toBe('cho');
 root().append(...noiDung);await vi.advanceTimersByTimeAsync(100);
 expect(lop()).toBeNull();expect(document.documentElement.hasAttribute('data-vfx')).toBe(false);expect(root().hasAttribute('inert')).toBe(false);expect(daChay()).toBe(false);
});
test('app_ve_muon_roi_moi_san_sang_van_luu_skeleton',async()=>{
 const noiDung=[...root().children];root().replaceChildren();moTrang();await vi.advanceTimersByTimeAsync(4000);
 root().append(...noiDung);m.sanSang();expect(lop()).not.toBeNull();
 await vi.advanceTimersByTimeAsync(100);expect(lop()).toBeNull();expect(localStorage.getItem(KHOA_SKELETON+'planner')).toBeNull();
 await vi.advanceTimersByTimeAsync(150);expect(localStorage.getItem(KHOA_SKELETON+'planner')).not.toBeNull();
});
test('san_sang_cho_dom_yen_150',async()=>{
 moTrang();await vi.advanceTimersByTimeAsync(500);m.sanSang();
 await vi.advanceTimersByTimeAsync(100);root().append(document.createElement('p'));
 await vi.advanceTimersByTimeAsync(140);expect(daChay()).toBe(false);
 await vi.advanceTimersByTimeAsync(10);expect(daChay()).toBe(true);
});
test('dom_khong_yen_thi_bat_dau_khi_con_1550',async()=>{
 moTrang();setInterval(()=>root().append(document.createElement('i')),50);
 await vi.advanceTimersByTimeAsync(500);m.sanSang();
 await vi.advanceTimersByTimeAsync(949);expect(daChay()).toBe(false);
 await vi.advanceTimersByTimeAsync(1);expect(daChay()).toBe(true);
});
test('rut_ngan_theo_k',()=>{
 moTrang();vi.advanceTimersByTime(2225);m.sanSang();
 expect(goiTren(bay()).map(g=>g.opt)).toContainEqual(expect.objectContaining({delay:225,duration:300}));
});
test('loi_trong_canh_in_thi_go_lop',()=>{
 moTrang();vi.advanceTimersByTime(1500);goc.animate=vi.fn(()=>{throw new Error('hong')});
 const log=vi.spyOn(console,'debug').mockImplementation(()=>{});
 m.sanSang();
 expect(log).toHaveBeenCalled();expect(lop()).toBeNull();expect(document.documentElement.hasAttribute('data-vfx')).toBe(false);expect(root().hasAttribute('inert')).toBe(false);
});
test('ket_thuc_luu_skeleton_va_tra_goc',async()=>{
 const mark=vi.spyOn(performance,'mark'),log=vi.spyOn(console,'debug').mockImplementation(()=>{});
 moTrang();await vi.advanceTimersByTimeAsync(500);m.sanSang();
 await vi.advanceTimersByTimeAsync(150);expect(daChay()).toBe(true);expect(root().hasAttribute('inert')).toBe(true);
 await vi.advanceTimersByTimeAsync(1549);expect(lop()).not.toBeNull();
 await vi.advanceTimersByTimeAsync(1);expect(lop()).toBeNull();
 expect(JSON.parse(localStorage.getItem(KHOA_SKELETON+'planner')!).khoi).toHaveLength(20);
 expect(root().hasAttribute('inert')).toBe(false);expect(root().hasAttribute('aria-busy')).toBe(false);expect(document.documentElement.hasAttribute('data-vfx')).toBe(false);
 expect(mark).toHaveBeenCalledWith('pp-vfx-xong');expect(log).toHaveBeenCalledWith('pp-vfx xong sau',2200,'ms');
 expect(document.activeElement).toBe(document.body);
});
test('khong_co_icon_goc_thi_mo_tai_cho',()=>{
 document.querySelector('[data-vfx-icon-goc]')!.remove();moTrang();vi.advanceTimersByTime(1500);m.sanSang();
 expect(goiTren(bay()).some(g=>g.kf.at(-1)?.opacity===0)).toBe(true);
});
test('icon_bay_ve_dung_cho_icon_goc',()=>{
 moTrang();vi.advanceTimersByTime(1500);m.sanSang();
 expect(goiTren(bay()).some(g=>String(g.kf.at(-1)?.transform).includes('scale('))).toBe(true);
});
test('khong_co_hieu_ung_luu_sau_khi_san_sang',async()=>{
 m.khoiDong('planner');expect(lop()).toBeNull();expect(root().hasAttribute('inert')).toBe(false);
 m.sanSang();await vi.advanceTimersByTimeAsync(149);expect(localStorage.getItem(KHOA_SKELETON+'planner')).toBeNull();
 await vi.advanceTimersByTimeAsync(1);expect(localStorage.getItem(KHOA_SKELETON+'planner')).not.toBeNull();
});
test('doi_co_cua_so_luu_skeleton',()=>{
 m.khoiDong('planner');window.dispatchEvent(new Event('resize'));
 vi.advanceTimersByTime(299);expect(localStorage.getItem(KHOA_SKELETON+'planner')).toBeNull();
 vi.advanceTimersByTime(1);expect(JSON.parse(localStorage.getItem(KHOA_SKELETON+'planner')!).khoi).toHaveLength(20);
});
test('cua_so_hep_khong_luu_skeleton',()=>{
 m.khoiDong('planner');window.matchMedia=hep;window.dispatchEvent(new Event('resize'));vi.advanceTimersByTime(300);
 expect(localStorage.getItem(KHOA_SKELETON+'planner')).toBeNull();
});
test('san_sang_goi_nhieu_lan_chi_lan_dau',()=>{
 moTrang();vi.advanceTimersByTime(1500);m.sanSang();const n=animate.mock.calls.length;m.sanSang();expect(animate.mock.calls.length).toBe(n);
});
test('so_cua_planner_doc_theo_kieu_en',()=>{
 const b=document.createElement('b');b.setAttribute('data-vfx','so');b.textContent='3,163,000';root().append(b);
 b.getBoundingClientRect=()=>({left:10,top:10,width:50,height:20,right:60,bottom:30,x:10,y:10,toJSON(){}}) as DOMRect;
 moTrang();vi.advanceTimersByTime(500);m.sanSang();vi.advanceTimersByTime(150);
 expect(b.textContent).toBe('0');
});
