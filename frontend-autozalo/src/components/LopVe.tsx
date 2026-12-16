import {useEffect,useRef,useState} from 'react';
import {Mesh,OrthographicCamera,PlaneGeometry,Scene,ShaderMaterial,Vector2,Vector3,Vector4,WebGLRenderer} from 'three';
import type {IUniform} from 'three';
import {FPS_LOP,TUY_CHON_GL,lichVe} from '../lib/lichVe';
import {FS_KIM_LOAI,FS_NEN,THAM_SO,VS} from '../lib/shaderLop';

/** Máy có WebGL không (jsdom và trình duyệt tắt WebGL thì không: khỏi gọi getContext cho đỡ báo lỗi). */
const coWebGl=()=>typeof WebGL2RenderingContext!=='undefined'||typeof WebGLRenderingContext!=='undefined';

/** Một lớp vẽ three.js phủ cửa sổ (`position: fixed`): `nen` là lớp 1 sau nội dung; `kim_loai` là lớp 3 trên nội dung, không
 *  chặn bấm. DPR tối đa 2; vẽ theo `lichVe` (giới hạn khung/giây, trang ẩn hay `tamDung` thì không vẽ,
 *  `prefers-reduced-motion` thì chỉ vẽ khi mở và khi đổi cỡ). Không tạo được WebGL (kể cả WebGL chạy bằng phần mềm) thì
 *  không vẽ gì: nền CSS của body thay chỗ lớp 1, không có viền kim loại. */
export function LopVe({loai,nen,tamDung=false}:{loai:'nen'|'kim_loai';nen:'light'|'dark';tamDung?:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);const [hong,setHong]=useState(false);
 const lich=useRef<ReturnType<typeof lichVe>|null>(null);const dung=useRef(tamDung);
 useEffect(()=>{dung.current=tamDung;lich.current?.tamDung(tamDung)},[tamDung]);
 useEffect(()=>{
  const cv=ref.current;if(!cv)return;
  if(!coWebGl()){setHong(true);return}
  let renderer:WebGLRenderer;
  try{renderer=new WebGLRenderer({canvas:cv,...TUY_CHON_GL})}catch{setHong(true);return}
  const ts=THAM_SO[nen];
  const u:Record<string,IUniform>={uRes:{value:new Vector2()},uTime:{value:0}};
  if(loai==='nen'){
   Object.assign(u,{uMau0:{value:new Vector3(...ts.nen.mau0)},uMau1:{value:new Vector3(...ts.nen.mau1)},uVet:{value:ts.nen.vet.map(v=>new Vector4(...v))}});
  }else{
   const k=ts.kimLoai;
   Object.assign(u,{uDpr:{value:1},uMuc:{value:1},uGoc:{value:k.goc},uTint:{value:new Vector3(...k.tint)},uQuet:{value:k.quet},
    uBong:{value:k.bong},uMauBong:{value:new Vector3(...k.mauBong)},uMauKinh:{value:new Vector3(...k.mauKinh)}});
  }
  const vatLieu=new ShaderMaterial({vertexShader:VS,fragmentShader:loai==='nen'?FS_NEN:FS_KIM_LOAI,uniforms:u,
   transparent:loai==='kim_loai',depthTest:false,depthWrite:false});
  const hinh=new PlaneGeometry(2,2);const canh=new Scene();canh.add(new Mesh(hinh,vatLieu));
  const may=new OrthographicCamera(-1,1,1,-1,0,1);
  const dpr=Math.min(window.devicePixelRatio||1,2);renderer.setPixelRatio(dpr);
  const capNhatCo=()=>{
   renderer.setSize(cv.clientWidth||window.innerWidth,cv.clientHeight||window.innerHeight,false);
   renderer.getDrawingBufferSize(u.uRes!.value as Vector2);
   if(u.uDpr)u.uDpr.value=dpr;
  };
  capNhatCo();
  const t0=performance.now();
  const ve=()=>{u.uTime!.value=(performance.now()-t0)/1000;renderer.render(canh,may)};
  const tinh=typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const l=lichVe(ve,FPS_LOP[loai],tinh,{raf:f=>requestAnimationFrame(f),huyRaf:id=>cancelAnimationFrame(id),an:()=>document.hidden});
  l.tamDung(dung.current);lich.current=l;
  const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{capNhatCo();l.doiCo()}):null;ro?.observe(cv);
  return()=>{l.huy();lich.current=null;ro?.disconnect();hinh.dispose();vatLieu.dispose();renderer.dispose()};
 },[loai,nen]);
 if(hong)return null;
 return <canvas ref={ref} className={loai==='nen'?'lop-nen':'lop-kim-loai'} aria-hidden="true"/>;
}
