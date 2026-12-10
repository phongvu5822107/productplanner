import {useEffect,useState} from 'react';
import {az} from '../services/api';
import type {LichSuCapNhat} from '../services/types';

/** "dd/mm/yyyy" từ 10 ký tự đầu của chuỗi ngày (ngày GitHub, hay giờ máy `YYYY-MM-DDTHH:MM:SS`): không đổi múi giờ. */
const ngay=(s:string)=>`${s.slice(8,10)}/${s.slice(5,7)}/${s.slice(0,4)}`;
const ngayGio=(s:string)=>`${ngay(s)} ${s.slice(11,16)}`;
const bay=(s:string|null|undefined)=>s?s.slice(0,7):'—';

/** Khung Cập nhật zca-js (P4) theo mẫu `#lopCapNhat`: mốc đã port, `main` mới nhất, bản npm, lần kiểm cuối; commit mới
 *  và file lệch kèm phần Rust cần port lại (file lõi ưu tiên); Kiểm tra ngay, Lập phiếu port. Kiểm xong thì gọi
 *  `onDaKiem` để thanh trên cập nhật số file lệch. */
export function CapNhatZca({onDong,onDaKiem}:{onDong:()=>void;onDaKiem:()=>void}){
 const [ls,setLs]=useState<LichSuCapNhat|null>(null);const [dangKiem,setDangKiem]=useState(false);
 const [loi,setLoi]=useState('');const [phieu,setPhieu]=useState('');
 const tai=()=>az.capNhatLichSu().then(setLs,(e:Error)=>setLoi(e.message));
 useEffect(()=>{void tai()},[]);
 const kiemNgay=async()=>{
  setDangKiem(true);setLoi('');setPhieu('');
  try{await az.capNhatKiem()}catch(e){setLoi((e as Error).message)}
  finally{await tai();setDangKiem(false);onDaKiem()}
 };
 const lapPhieu=async()=>{
  setLoi('');setPhieu('');
  try{setPhieu((await az.phieuPort()).tep)}catch(e){setLoi((e as Error).message)}
 };
 const lk=ls?.lan_kiem??null;const mn=ls?.moi_nhat??null;
 return <div className="lop mo" onClick={e=>{if(e.target===e.currentTarget)onDong()}}>
  <div className="hop" role="dialog" aria-modal="true" aria-label="Cập nhật zca-js">
   <h2>Cập nhật zca-js</h2>
   {ls?<div className="meta">
    <span>Mốc đã port</span><b>{`${bay(ls.moc.commit)} · ${ls.moc.phien_ban}`}</b>
    <span>Mới nhất trên main</span><b>{mn?`${bay(mn.head)} · ${ngay(mn.head_luc)} · ${mn.head_tieu_de}`:bay(lk?.head)}</b>
    <span>npm</span><b>{mn?.npm??lk?.npm??'—'}</b>
    <span>Kiểm lần cuối</span>
    <b>{lk?`${ngayGio(lk.gio)} · ${lk.tu_dong?'tự động':'bấm tay'} · ${lk.ok?'xong':`lỗi: ${lk.loi??''}`}`:'chưa kiểm'}</b>
   </div>:!loi&&<p className="muted">Đang tải…</p>}
   {ls&&!lk&&<p className="muted">Chưa kiểm lần nào.</p>}
   {ls&&lk?.ok&&lk.head===ls.moc.commit&&!mn&&<p className="muted">Không đổi — main vẫn ở mốc đã port.</p>}
   {mn&&<>
    <h2 className="muc">{`Commit mới (${mn.tong_commit})`}</h2>
    <table><tbody>{mn.commit.map(c=><tr key={c.sha}><td><code>{c.sha.slice(0,7)}</code></td><td>{ngay(c.luc)}</td><td>{c.tieu_de}</td></tr>)}</tbody></table>
    {mn.commit.length<mn.tong_commit&&<p className="muted">{`GitHub chỉ trả ${mn.commit.length}/${mn.tong_commit} commit`}</p>}
    <h2 className="muc">File đổi → phần cần port lại</h2>
    {mn.file.length?<table>
     <thead><tr><th>File zca-js</th><th>Trạng thái</th><th>Ảnh hưởng</th></tr></thead>
     <tbody>{mn.file.map(f=><tr key={f.duong} className={f.uu_tien?'uu-tien':undefined}>
      <td><code>{f.duong}</code></td><td>{f.trang_thai}</td><td>{f.anh_huong}</td></tr>)}</tbody>
    </table>:<p className="muted">Không có file nguồn nào đổi.</p>}
    {mn.cay_cat_bot&&<p className="muted">GitHub cắt bớt cây file: danh sách có thể thiếu</p>}
   </>}
   {ls&&ls.cac_lan.length>0&&<details>
    <summary>{`Các lần kiểm có thay đổi (${ls.cac_lan.length})`}</summary>
    <ul>{ls.cac_lan.map((d,i)=><li key={i}>{`${d.gio?ngayGio(d.gio):'—'} · ${bay(d.head)} · ${d.so_file} file`}</li>)}</ul>
   </details>}
   {loi&&<div className="loi" role="alert">{loi}</div>}
   {phieu&&<p className="muted" role="status">{`Đã lập phiếu: ${phieu}`}</p>}
   <div className="nut-cuoi">
    <button type="button" className="btn" disabled={dangKiem} onClick={()=>void kiemNgay()}>{dangKiem?'Đang kiểm tra…':'Kiểm tra ngay'}</button>
    <button type="button" className="btn chinh" disabled={!mn?.file.length} onClick={()=>void lapPhieu()}>Lập phiếu port</button>
    <button type="button" className="btn" onClick={onDong}>Đóng</button>
   </div>
  </div>
 </div>;
}
