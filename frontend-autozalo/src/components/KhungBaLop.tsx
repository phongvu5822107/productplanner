import type {ReactNode} from 'react';
import {LopVe} from './LopVe';

/** Khung ba lớp của dashboard: lớp 1 nền three.js, lớp 2 nội dung (khung cuộn nằm trong mép trong của viền kim loại),
 *  lớp 3 viền kim loại three.js không chặn bấm. `dungNen`: lớp nền bị che kín (lớp phủ Hàm zca-js) thì thôi vẽ. */
export function KhungBaLop({nen,dungNen=false,children}:{nen:'light'|'dark';dungNen?:boolean;children:ReactNode}){
 return <>
  <LopVe loai="nen" nen={nen} tamDung={dungNen}/>
  <div className="noi-dung">{children}</div>
  <LopVe loai="kim_loai" nen={nen}/>
 </>;
}
