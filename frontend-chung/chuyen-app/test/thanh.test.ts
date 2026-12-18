import {test,expect,vi,afterEach} from 'vitest';
import {chayThanh} from '../thanh';

const goc=Element.prototype as unknown as {animate?:unknown};
afterEach(()=>{vi.restoreAllMocks();delete goc.animate;document.body.innerHTML=''});

test('cot_moc_lech_nhau_tong_100',()=>{
 const animate=vi.fn();goc.animate=animate;
 const cot=[0,1,2].map(i=>{const e=document.createElement('i');e.dataset.vfxThanh='y';document.body.append(e);
  vi.spyOn(e,'getBoundingClientRect').mockReturnValue({left:10+i*20,top:100,width:10,height:50,right:20+i*20,bottom:150,x:10,y:100,toJSON(){}} as DOMRect);return e});
 chayThanh(document,550,1000,1024,768);
 expect(animate).toHaveBeenCalledTimes(3);
 expect(animate.mock.calls.map(c=>c[1].delay)).toEqual([550,600,650]);
 expect(animate.mock.calls[0]![1]).toMatchObject({duration:800,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
 expect(animate.mock.calls[0]![0][0]).toEqual({transform:'scaleY(0)'});
 expect(cot[0]!.style.transformOrigin).toBe('50% 100%');
});
test('thanh_ngang_goc_trai_va_bo_tinh',()=>{
 const animate=vi.fn();goc.animate=animate;
 const x=document.createElement('i');x.dataset.vfxThanh='x';document.body.append(x);
 const tinh=document.createElement('div');tinh.setAttribute('data-vfx-tinh','');const y=document.createElement('i');y.dataset.vfxThanh='y';tinh.append(y);document.body.append(tinh);
 for(const e of [x,y])vi.spyOn(e,'getBoundingClientRect').mockReturnValue({left:10,top:10,width:100,height:8,right:110,bottom:18,x:10,y:10,toJSON(){}} as DOMRect);
 chayThanh(document,0,1000,1024,768);
 expect(animate).toHaveBeenCalledTimes(1);expect(animate.mock.calls[0]![0][0]).toEqual({transform:'scaleX(0)'});expect(x.style.transformOrigin).toBe('0 50%');
});
