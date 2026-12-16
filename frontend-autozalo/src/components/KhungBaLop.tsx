import type {ReactNode} from 'react';
import {LopVe} from './LopVe';

/** Khung ba lớp của dashboard: lớp 1 nền three.js, lớp 2 nội dung (khung cuộn, đệm 36px để không nằm dưới viền kim loại),
 *  lớp 3 viền kim loại three.js không chặn bấm. */
export function KhungBaLop({nen,children}:{nen:'light'|'dark';children:ReactNode}){
 return <>
  <LopVe loai="nen" nen={nen}/>
  <div className="noi-dung">{children}</div>
  <LopVe loai="kim_loai" nen={nen}/>
 </>;
}
