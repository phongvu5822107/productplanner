import {test,expect,vi,beforeEach,afterEach} from 'vitest';
import {truocKhiTai} from '../truocKhiTai';
import {ghiNoi,KHOA_NOI} from '../noi';
import {hienGoc,ID_LOP} from '../lopPhu';
import {macDinh} from '../skeleton';
import type {BanGhiNoi,CuaSoVfx} from '../kieu';

const goc=Element.prototype as unknown as {animate?:unknown};
const svgGoc=SVGElement.prototype as unknown as {getTotalLength?:()=>number};
beforeEach(()=>{goc.animate=vi.fn();svgGoc.getTotalLength=()=>40});
afterEach(()=>{delete goc.animate;delete svgGoc.getTotalLength;document.body.innerHTML='';hienGoc();sessionStorage.clear();localStorage.clear();
 delete (window as CuaSoVfx).__ppVfx;delete (window as {matchMedia?:unknown}).matchMedia;vi.restoreAllMocks()});

const noi=(den:BanGhiNoi['den']):BanGhiNoi=>({tu:'flowdeck',den,t0:Date.now(),khoi:macDinh('autozalo'),mau:{nen:'#101010',khoi:'#202020',khoiTrong:'#303030'}});

test('co_ban_ghi_noi_dung_cua_no',()=>{
 const b=noi('planner');ghiNoi(b);
 const tt=truocKhiTai('planner');
 expect(tt).toMatchObject({app:'planner',nguon:'noi',t0:b.t0});expect((window as CuaSoVfx).__ppVfx).toEqual(tt);
 const lop=document.getElementById(ID_LOP)!;expect(lop).not.toBeNull();
 expect((lop.querySelector('[data-vfx-lop="khoi"]') as HTMLElement).style.left).toBe(`${b.khoi[0]!.x}%`);
 expect(document.documentElement.dataset.vfx).toBe('cho');expect(sessionStorage.getItem(KHOA_NOI)).toBeNull();
});
test('f5_sau_khi_chuyen_la_khoi_dong',()=>{
 ghiNoi(noi('planner'));truocKhiTai('planner');document.body.innerHTML='';hienGoc();
 expect(truocKhiTai('planner')).toMatchObject({app:'planner',nguon:'khoi-dong',t0:Math.round(performance.timeOrigin)});
});
test('ban_ghi_cua_app_khac_bo_qua',()=>{
 ghiNoi(noi('autozalo'));expect(truocKhiTai('planner')?.nguon).toBe('khoi-dong');
});
test('chot_chan_go_lop_khi_app_khong_tai_duoc',()=>{
 vi.useFakeTimers();
 try{
  document.body.innerHTML='<div id="root" inert aria-busy="true"></div>';ghiNoi(noi('planner'));truocKhiTai('planner');
  vi.advanceTimersByTime(3499);expect(document.getElementById(ID_LOP)).not.toBeNull();
  vi.advanceTimersByTime(1);expect(document.getElementById(ID_LOP)).toBeNull();expect(document.documentElement.hasAttribute('data-vfx')).toBe(false);
  expect(document.getElementById('root')!.hasAttribute('inert')).toBe(false);
 }finally{vi.useRealTimers()}
});
test('khong_duoc_chay_thi_khong_ve',()=>{
 ghiNoi(noi('planner'));
 window.matchMedia=((q:string)=>({matches:q==='(max-width: 700px)',media:q})) as unknown as typeof window.matchMedia;
 const log=vi.spyOn(console,'debug').mockImplementation(()=>{});
 expect(truocKhiTai('planner')).toBeNull();
 expect(document.getElementById(ID_LOP)).toBeNull();expect(document.documentElement.hasAttribute('data-vfx')).toBe(false);
 expect(sessionStorage.getItem(KHOA_NOI)).toBeNull();expect(log).toHaveBeenCalledWith('pp-vfx bỏ qua:','hep');
});
