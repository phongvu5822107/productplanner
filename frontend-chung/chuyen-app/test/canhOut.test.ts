import {test,expect,vi,beforeEach,afterEach} from 'vitest';
import {di} from '../canhOut';
import {KHOA_NOI} from '../noi';
import {ID_LOP} from '../lopPhu';
import {luuSkeleton,macDinh} from '../skeleton';

type Goi={kf:Record<string,unknown>[];opt:KeyframeAnimationOptions;an:{cancel:ReturnType<typeof vi.fn>}};
const goc=Element.prototype as unknown as {animate?:unknown};
const svgGoc=SVGElement.prototype as unknown as {getTotalLength?:()=>number};
let animate:ReturnType<typeof vi.fn>;
beforeEach(()=>{
 vi.useFakeTimers();
 animate=vi.fn(()=>({cancel:vi.fn(),finished:Promise.resolve()}));goc.animate=animate;svgGoc.getTotalLength=()=>40;
 document.body.innerHTML='<div id="root"><span data-vfx-icon-goc></span></div>';
});
afterEach(()=>{vi.runOnlyPendingTimers();vi.useRealTimers();delete goc.animate;delete svgGoc.getTotalLength;
 document.body.innerHTML='';sessionStorage.clear();localStorage.clear()});

const root=()=>document.getElementById('root')!;
const lop=()=>document.getElementById(ID_LOP);
const phan=(vai:string)=>document.querySelector(`#${ID_LOP} [data-vfx-lop="${vai}"]`);
/** Các lần animate() gọi trên đúng phần tử el. */
const goiTren=(el:Element|null):Goi[]=>animate.mock.contexts.flatMap((c,i)=>c===el?[{kf:animate.mock.calls[i]![0],opt:animate.mock.calls[i]![1],an:animate.mock.results[i]!.value}]:[]);

test('khong_duoc_chay_thi_chuyen_ngay',()=>{
 delete goc.animate;const spy=vi.fn();
 void di('planner','flowdeck','/flowdeck/',spy);
 expect(spy).toHaveBeenCalledWith('/flowdeck/');expect(sessionStorage.getItem(KHOA_NOI)).toBeNull();expect(lop()).toBeNull();
});
test('chuyen_o_1300_va_ghi_noi',()=>{
 const spy=vi.fn();void di('planner','flowdeck','/flowdeck/',spy);
 vi.advanceTimersByTime(1299);expect(spy).not.toHaveBeenCalled();
 vi.advanceTimersByTime(1);expect(spy).toHaveBeenCalledWith('/flowdeck/');
 const b=JSON.parse(sessionStorage.getItem(KHOA_NOI)!);
 expect(b).toMatchObject({tu:'planner',den:'flowdeck'});expect(b.khoi).toHaveLength(20);expect(b.khoi).toEqual(macDinh('flowdeck'));
});
test('icon_bay_200_den_1000',()=>{
 void di('planner','flowdeck','/flowdeck/',vi.fn());
 expect(goiTren(phan('bay')).map(g=>g.opt)).toContainEqual(expect.objectContaining({delay:200,duration:800,easing:'cubic-bezier(.3,0,.2,1)'}));
});
test('goc_app_inert_trong_luc_chuyen',()=>{
 void di('planner','flowdeck','/flowdeck/',vi.fn());vi.advanceTimersByTime(100);
 expect(root().hasAttribute('inert')).toBe(true);expect(root().getAttribute('aria-busy')).toBe('true');
});
test('bam_hai_lan_chi_chuyen_mot_lan',()=>{
 const spy=vi.fn();void di('planner','flowdeck','/flowdeck/',spy);void di('planner','autozalo','/autozalo/',spy);
 vi.advanceTimersByTime(1300);expect(spy).toHaveBeenCalledTimes(1);expect(spy).toHaveBeenCalledWith('/flowdeck/');
});
test('loi_giua_chung_van_chuyen_trang',()=>{
 goc.animate=vi.fn(()=>{throw new Error('hong')});const spy=vi.fn(),log=vi.spyOn(console,'debug').mockImplementation(()=>{});
 void di('planner','flowdeck','/flowdeck/',spy);expect(log).toHaveBeenCalled();log.mockRestore();
 expect(spy).toHaveBeenCalledWith('/flowdeck/');expect(lop()).toBeNull();expect(root().hasAttribute('inert')).toBe(false);
});
test('khoi_bien_dang_toi_skeleton_da_luu',()=>{
 const B=macDinh('autozalo'),mau={nen:'#010101',khoi:'#020202',khoiTrong:'#030303'};luuSkeleton('flowdeck',{khoi:B,mau});
 void di('planner','flowdeck','/flowdeck/',vi.fn());
 const bd=goiTren(phan('khoi')).find(g=>g.opt.delay===800)!;
 expect(bd.opt).toMatchObject({duration:500,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
 expect(bd.kf.at(-1)).toMatchObject({left:`${B[0]!.x}%`,width:`${B[0]!.w}%`,opacity:B[0]!.o,backgroundColor:B[0]!.trong?mau.khoiTrong:mau.khoi});
 vi.advanceTimersByTime(1300);expect(JSON.parse(sessionStorage.getItem(KHOA_NOI)!).mau).toEqual(mau);
});
test('nen_lop_phu_mo_dan_roi_doi_mau',()=>{
 void di('planner','flowdeck','/flowdeck/',vi.fn());
 const ds=goiTren(lop());
 expect(ds[0]!.kf[0]!.backgroundColor).toBe('transparent');expect(ds[0]!.opt).toMatchObject({duration:800});
 expect(ds.find(g=>g.opt.delay===800)?.opt).toMatchObject({duration:500});
});
test('chot_chan_3500_go_lop_va_tra_app',()=>{
 const spy=vi.fn();void di('planner','flowdeck','/flowdeck/',spy);
 const mo=goiTren(root())[0]!;
 vi.advanceTimersByTime(3499);expect(lop()).not.toBeNull();
 vi.advanceTimersByTime(1);
 expect(lop()).toBeNull();expect(root().hasAttribute('inert')).toBe(false);expect(root().hasAttribute('aria-busy')).toBe(false);
 expect(mo.an.cancel).toHaveBeenCalled();
 void di('planner','autozalo','/autozalo/',spy);vi.advanceTimersByTime(1300);expect(spy).toHaveBeenLastCalledWith('/autozalo/');
});
test('quay_lai_tu_bfcache_go_lop',()=>{
 void di('planner','flowdeck','/flowdeck/',vi.fn());vi.advanceTimersByTime(1300);expect(lop()).not.toBeNull();
 window.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));
 expect(lop()).toBeNull();expect(root().hasAttribute('inert')).toBe(false);
});
test('icon_goc_an_khi_bay_va_hien_lai_khi_go',()=>{
 const ic=document.querySelector<HTMLElement>('[data-vfx-icon-goc]')!;
 void di('planner','flowdeck','/flowdeck/',vi.fn());expect(ic.style.visibility).toBe('hidden');
 vi.advanceTimersByTime(3500);expect(ic.style.visibility).toBe('');
});
