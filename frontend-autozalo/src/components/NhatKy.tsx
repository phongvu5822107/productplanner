import {useEffect,useState} from 'react';
import {az} from '../services/api';
import type {DongNhatKy} from '../services/types';

const gio=(luc:number)=>new Date(luc).toLocaleTimeString('vi-VN',{hour12:false});

/** 200 lần gọi gần nhất (`az.goi`): chỉ tên tham số và độ dài, không có giá trị. Tải lại khi `phien` đổi (sau mỗi lần chạy). */
export function NhatKy({phien}:{phien:number}){
 const [ds,setDs]=useState<DongNhatKy[]|null>(null);const [loi,setLoi]=useState('');
 useEffect(()=>{
  let bo=false;
  az.nhatKy().then(r=>{if(!bo){setDs(r.items);setLoi('')}},(e:Error)=>{if(!bo)setLoi(e.message)});
  return()=>{bo=true};
 },[phien]);
 if(loi)return <div className="loi" role="alert">{loi}</div>;
 if(!ds)return <div className="muted trong">Đang tải…</div>;
 if(!ds.length)return <div className="muted trong">Chưa gọi hàm nào.</div>;
 return <div className="bang"><table><thead><tr><th>Lúc</th><th>Hàm</th><th>Kết quả</th><th>Mã lỗi</th><th>ms</th><th>Tham số</th></tr></thead>
  <tbody>{ds.map(d=><tr key={d.id}><td className="mono">{gio(d.luc)}</td><td className="mono">{d.ham}</td><td>{d.ket_qua}</td>
   <td>{d.ma_loi??''}</td><td>{d.thoi_gian_ms??''}</td><td className="mono">{d.tham_so_rut_gon}</td></tr>)}</tbody></table></div>;
}
