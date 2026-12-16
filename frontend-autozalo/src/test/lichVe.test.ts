import {test,expect} from 'vitest';
import {FPS_LOP,TUY_CHON_GL,lichVe} from '../lib/lichVe';

/** Môi trường giả cho lịch vẽ: requestAnimationFrame chạy tay theo mốc thời gian. */
function moiTruong(){
 let cb:((t:number)=>void)|null=null;
 const m={an:false,huy:0,
  raf:(f:(t:number)=>void)=>{cb=f;return 1},huyRaf:()=>{m.huy++},
  chay:(t:number)=>{const f=cb;cb=null;f?.(t)},coHen:()=>cb!==null};
 return m;
}
const khung=(i:number)=>i*1000/60; // màn 60 Hz

test('lich_ve_gioi_han_fps_tam_dung_va_trang_an',()=>{
 const m=moiTruong();let ve=0;
 const l=lichVe(()=>{ve++},15,false,{raf:m.raf,huyRaf:m.huyRaf,an:()=>m.an});
 for(let i=0;i<=12;i++)m.chay(khung(i));
 expect(ve).toBe(4); // 0, 66.7, 133.3, 200 ms: 15 khung/giây trên màn 60 Hz
 l.tamDung(true);for(let i=13;i<=24;i++)m.chay(khung(i));expect(ve).toBe(4);
 l.tamDung(false);m.chay(khung(25));expect(ve).toBe(5);
 m.an=true;for(let i=26;i<=40;i++)m.chay(khung(i));expect(ve).toBe(5);
 m.an=false;l.huy();expect(m.huy).toBe(1);m.chay(khung(41));expect(ve).toBe(5);
});

test('lich_ve_tinh_ve_mot_khung_va_ve_lai_khi_doi_co',()=>{
 // prefers-reduced-motion: không xin requestAnimationFrame; đổi cỡ xoá canvas nên phải vẽ lại ngay
 const m=moiTruong();let ve=0;
 const l=lichVe(()=>{ve++},30,true,{raf:m.raf,huyRaf:m.huyRaf,an:()=>m.an});
 expect(ve).toBe(1);expect(m.coHen()).toBe(false);
 l.doiCo();l.doiCo();expect(ve).toBe(3);
});

test('tuy_chon_gl_tiet_kiem',()=>{
 // không MSAA, không depth/stencil; WebGL chạy bằng phần mềm thì không tạo ngữ cảnh (rơi về nền CSS)
 expect(TUY_CHON_GL).toMatchObject({antialias:false,depth:false,stencil:false,failIfMajorPerformanceCaveat:true});
 expect(FPS_LOP.nen).toBeLessThanOrEqual(15);expect(FPS_LOP.kim_loai).toBeLessThanOrEqual(30);
});
