import {test,expect,beforeEach,afterEach} from 'vitest';
import {taoLopPhu,hopBay,anGoc,hienGoc,ID_LOP} from '../lopPhu';
import {macDinh} from '../skeleton';

const svgGoc=SVGElement.prototype as unknown as {getTotalLength?:()=>number};
beforeEach(()=>{svgGoc.getTotalLength=()=>40});
afterEach(()=>{delete svgGoc.getTotalLength;document.body.innerHTML='';hienGoc()});
const mau={nen:'#101010',khoi:'#202020',khoiTrong:'#303030'};

test('tao_mot_lan',()=>{
 const a=taoLopPhu(),b=taoLopPhu();
 expect(document.querySelectorAll('#'+ID_LOP)).toHaveLength(1);expect(b.goc).toBe(a.goc);expect(a.khoi).toHaveLength(20);
 expect(a.goc.style.position).toBe('fixed');expect(a.goc.style.zIndex).toBe('2147483647');expect(a.goc.style.pointerEvents).toBe('none');
});
test('ve_khoi_va_mau',()=>{
 const l=taoLopPhu();l.ve(macDinh('planner').map((k,i)=>i===0?{x:21,y:11,w:58,h:74,r:16,trong:false,o:1}:k),mau);
 const k0=l.khoi[0]!.style;
 expect(k0.left).toBe('21%');expect(k0.width).toBe('58%');expect(k0.borderRadius).toBe('16px');expect(k0.backgroundColor).toBe('rgb(32, 32, 32)');
 expect(l.khoi[6]!.style.backgroundColor).toBe('rgb(48, 48, 48)');
 expect(l.goc.style.backgroundColor).toBe('rgb(16, 16, 16)');
});
test('khung_tron_le_16',()=>{
 const l=taoLopPhu();expect(l.khungTron.style.inset).toBe('-16%');expect(l.khungTron.style.borderRadius).toBe('50%');
});
test('hop_bay_gap_5_2',()=>{
 const h=hopBay({left:12,top:10,width:27,height:27} as DOMRect,1280,800);
 expect(h.co).toBeCloseTo(140.4);expect(h.trai).toBeCloseTo(569.8);expect(h.tren).toBeCloseTo(329.8);
 expect(h.bienGoc).toContain('translate(-614.5px, -376.5px)');expect(h.bienGoc).toContain('scale(0.1923');
});
test('hop_bay_co_san_thi_thu_theo_icon_that',()=>{
 const h=hopBay({left:12,top:10,width:28,height:28} as DOMRect,1280,800,140.4);
 expect(h.co).toBe(140.4);expect(h.bienGoc).toContain(`scale(${28/140.4})`);
});
test('an_icon_goc_toi_khi_hien_goc',()=>{
 document.body.innerHTML='<button><span data-vfx-icon-goc></span></button>';const ic=document.querySelector('[data-vfx-icon-goc]')!;
 anGoc();expect(getComputedStyle(ic).visibility).toBe('hidden');hienGoc();expect(getComputedStyle(ic).visibility).not.toBe('hidden');
});
test('an_hien_goc',()=>{
 anGoc();expect(document.documentElement.dataset.vfx).toBe('cho');expect(document.getElementById('pp-chuyen-app-an')).not.toBeNull();
 hienGoc();expect(document.documentElement.hasAttribute('data-vfx')).toBe(false);expect(document.getElementById('pp-chuyen-app-an')).toBeNull();
});
test('dat_icon_an_net',()=>{
 const l=taoLopPhu();l.datIcon('flowdeck','an');
 const svg=l.icon.querySelector('svg')!;expect(svg).not.toBeNull();expect(svg.innerHTML).toContain('rect');
 expect((svg.querySelector('rect') as SVGElement).style.strokeDashoffset).not.toBe('');
 l.datIcon('autozalo','hien');expect((l.icon.querySelector('path') as SVGElement).style.strokeDashoffset).toBe('');
});
test('go_xoa_lop',()=>{const l=taoLopPhu();l.go();expect(document.getElementById(ID_LOP)).toBeNull()});
