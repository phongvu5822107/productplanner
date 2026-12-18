import {test,expect,vi,afterEach} from 'vitest';
import {ICON_SVG,thuNet,veNet,anNet,hienNet} from '../icon';

const goc=Element.prototype as unknown as {animate?:unknown};
afterEach(()=>{vi.restoreAllMocks();delete goc.animate;document.body.innerHTML=''});

/** svg 3 path, độ dài nét giả 10, 20, 30. */
function svg3(){
 document.body.innerHTML='<svg viewBox="0 0 24 24"><path d="M0 0h10"/><path d="M0 2h20"/><path d="M0 4h30"/></svg>';
 const s=document.querySelector('svg') as SVGSVGElement;const ds=[...s.querySelectorAll('path')];
 ds.forEach((p,i)=>{(p as unknown as {getTotalLength:()=>number}).getTotalLength=()=>[10,20,30][i]!});
 return {s,ds};
}

test('ba_icon_la_svg_net',()=>{
 for(const id of ['planner','flowdeck','autozalo'] as const){
  const d=new DOMParser().parseFromString(ICON_SVG[id],'image/svg+xml').documentElement;
  expect(d.tagName).toBe('svg');expect(d.querySelectorAll('path,rect,line,circle,polyline').length).toBeGreaterThanOrEqual(id==='autozalo'?2:3);
 }
 expect(ICON_SVG.planner).toContain('stroke="#E48AA9"');expect(ICON_SVG.planner).toContain('stroke-width="1.6"');
 expect(ICON_SVG.flowdeck).toContain('stroke="#6366F1"');expect(ICON_SVG.autozalo).toContain('stroke="#0068FF"');
});
test('thu_net_nguoc_thu_tu',()=>{
 const animate=vi.fn();goc.animate=animate;const {s,ds}=svg3();
 thuNet(s,750,350);
 const goi=(i:number)=>animate.mock.calls.find(c=>animate.mock.contexts[animate.mock.calls.indexOf(c)]===ds[i])!;
 expect(goi(2)[1]).toMatchObject({delay:750,duration:227.5,easing:'cubic-bezier(.45,0,.25,1)',fill:'both'});
 expect(goi(0)[1].delay).toBeCloseTo(872.5);
 expect(goi(0)[0]).toEqual([{strokeDashoffset:0},{strokeDashoffset:13}]);
 expect(ds[0]!.style.strokeDasharray).toBe('10 16');
});
test('ve_net_dung_thu_tu',()=>{
 const animate=vi.fn();goc.animate=animate;const {s,ds}=svg3();
 veNet(s,0,550);
 expect(animate.mock.contexts[0]).toBe(ds[0]);expect(animate.mock.calls[0]![1].delay).toBe(0);
 expect(animate.mock.calls[0]![0]).toEqual([{strokeDashoffset:13},{strokeDashoffset:0}]);
});
test('an_hien_net',()=>{
 const {s,ds}=svg3();
 anNet(s);expect(ds[0]!.style.strokeDashoffset).toBe('13');expect(ds[2]!.style.strokeDasharray).toBe('30 36');
 hienNet(s);expect(ds[0]!.style.strokeDashoffset).toBe('');expect(ds[0]!.style.strokeDasharray).toBe('');
});
