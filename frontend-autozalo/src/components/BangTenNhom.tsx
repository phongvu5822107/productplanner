import {useState} from 'react';
import {soVi} from '../lib/dinhDang';
import {gioNgay} from '../lib/gio';
import {layTenNhom} from '../services/tenNhom';
import type {TenNhom} from '../services/types';

/** Mục Tên nhóm trong Cài đặt (spec 2026-12-16 mục 9): mọi nhóm có tin nhận, nhiều tin ở trên. "Lấy tên nhóm từ Zalo"
 *  gọi getGroupInfo cho nhóm chưa có tên, "Lấy lại tất cả" cho mọi nhóm (để theo kịp nhóm đổi tên); cần đang đăng nhập
 *  Zalo. Map lưu qua `onLuu` (App ghi vào `ui_settings`, khoá `ui.azTenNhom`), không vào autozalo.db. */
export function BangTenNhom({nhom,map,dangNhap,onLuu}:{nhom:{thread_id:string;so_tin:number}[];map:TenNhom;dangNhap:boolean;
 onLuu:(m:TenNhom)=>Promise<void>}){
 const [dangLay,setDangLay]=useState(false);const [bao,setBao]=useState('');const [loi,setLoi]=useState('');
 const lay=async(tatCa:boolean)=>{
  const ids=nhom.map(n=>n.thread_id).filter(id=>tatCa||!map[id]);
  setBao('');setLoi('');
  if(!ids.length){setBao('Mọi nhóm đã có tên');return}
  setDangLay(true);
  try{const r=await layTenNhom(ids,map,Date.now());await onLuu(r.map);setBao(`Đã điền ${r.dien}/${r.tong} tên`)}
  catch(e){setLoi((e as Error).message)}
  finally{setDangLay(false)}
 };
 const khoa=!dangNhap||dangLay;
 return <>
  <div className="dong">
   <span className="sp">Tên chỉ để hiển thị (Top 3 nhóm, Sự kiện trực tiếp); autozalo.db chỉ lưu groupID.</span>
   <button type="button" className="btn" disabled={khoa} onClick={()=>void lay(false)}>Lấy tên nhóm từ Zalo</button>
   <button type="button" className="btn" disabled={khoa} onClick={()=>void lay(true)}>Lấy lại tất cả</button>
  </div>
  {!dangNhap&&<div className="muted">Cần kết nối và đăng nhập Zalo</div>}
  {dangLay&&<div className="muted">Đang lấy tên nhóm…</div>}
  {bao&&<div className="muted" role="status">{bao}</div>}
  {loi&&<div className="loi" role="alert">{loi}</div>}
  {nhom.length?<table className="bang-ten-nhom" aria-label="Tên nhóm">
   <thead><tr><th>Group ID</th><th>Tên nhóm</th><th>Tin nhận</th><th>Lấy lúc</th></tr></thead>
   <tbody>{nhom.map(n=>{const m=map[n.thread_id];return <tr key={n.thread_id}>
    <td className="mono">{n.thread_id}</td><td>{m?m.ten:<span className="muted">chưa có</span>}</td>
    <td>{soVi(n.so_tin)}</td><td>{m?gioNgay(m.luc):''}</td></tr>})}</tbody>
  </table>:<div className="muted">Chưa có nhóm nào có tin nhận.</div>}
 </>;
}
