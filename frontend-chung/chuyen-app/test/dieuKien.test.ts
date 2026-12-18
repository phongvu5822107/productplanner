import {test,expect,vi,beforeEach,afterEach} from 'vitest';
import {lyDoKhongChay,duocChay} from '../dieuKien';

const goc=Element.prototype as unknown as {animate?:unknown};
/** matchMedia giả: chỉ các truy vấn trong `khop` là khớp. */
function media(khop:string[]){
 window.matchMedia=((q:string)=>({matches:khop.includes(q),media:q,onchange:null,addListener(){},removeListener(){},
  addEventListener(){},removeEventListener(){},dispatchEvent(){return false}})) as unknown as typeof window.matchMedia;
}
beforeEach(()=>{goc.animate=vi.fn();media([])});
afterEach(()=>{delete goc.animate;delete (window as {__ppSettings?:unknown}).__ppSettings;
 Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true})});

test('khong_co_web_animations_thi_khong_chay',()=>{delete goc.animate;expect(lyDoKhongChay()).toBe('khong-animate');expect(duocChay()).toBe(false)});
test('cua_so_hep_700_thi_khong_chay',()=>{media(['(max-width: 700px)']);expect(lyDoKhongChay()).toBe('hep')});
test('giam_chuyen_dong_thi_khong_chay',()=>{media(['(prefers-reduced-motion: reduce)']);expect(lyDoKhongChay()).toBe('giam-chuyen-dong')});
test('trang_an_thi_khong_chay',()=>{Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});expect(lyDoKhongChay()).toBe('an')});
test('co_vfxAn_thi_khong_chay',()=>{(window as {__ppSettings?:unknown}).__ppSettings={__vfxAn:true};expect(lyDoKhongChay()).toBe('vfxAn')});
test('binh_thuong_thi_chay',()=>{expect(lyDoKhongChay()).toBeNull();expect(duocChay()).toBe(true)});
