import {useState} from 'react';
import {LoiApi} from '../services/api';
import {NhatKy} from './NhatKy';
import type {TienTrinhDongBo} from '../services/types';

export type TrangThaiChay=
 |{loai:'cho'}
 |{loai:'dang_chay';ham:string;id:string}
 |{loai:'xong';ham:string;ketQua:unknown;ms:number}
 |{loai:'loi';ham:string;loi:Error;ms:number};

const giay=(ms:number)=>String(Math.round(ms/100)/10).replace('.',',');

/** Lỗi cho người dùng: giới hạn tần suất kèm thời gian chờ ("Chờ 0,8 s"); còn lại là thông báo của server. */
export function moTaLoi(e:Error):string{
 if(e instanceof LoiApi&&e.cho_ms!==undefined)return `${e.message}. Chờ ${giay(e.cho_ms)} s rồi chạy lại.`;
 return e.message;
}

/** Chữ tiến trình `syncMessages`: trạng thái điện thoại, số hội thoại, số tin. */
export function moTaTienTrinh(t:TienTrinhDongBo):string{
 switch(t.loai){
  case 'dien_thoai':return t.chu;
  case 'hoi_thoai':return `${t.tong} hội thoại`;
  case 'tin':return `${t.tin} tin (${t.hoi_thoai}/${t.tong_hoi_thoai} hội thoại)`;
 }
}

/** Cột phải: kết quả lần chạy gần nhất (JSON đã giải mã) và nhật ký gọi; đang chạy `syncMessages` thì hiện tiến trình
 *  mới nhất của `autozalo_poll`. */
export function KetQua({chay,phienNhatKy,tienTrinh=null}:{chay:TrangThaiChay;phienNhatKy:number;tienTrinh?:TienTrinhDongBo|null}){
 const [tab,setTab]=useState<'kq'|'nk'>('kq');
 const nut=(k:'kq'|'nk',nhan:string)=><button type="button" role="tab" aria-selected={tab===k} className={tab===k?'on':''} onClick={()=>setTab(k)}>{nhan}</button>;
 return <>
  <div className="tab" role="tablist">{nut('kq','Kết quả')}{nut('nk','Nhật ký gọi')}</div>
  {tab==='nk'?<NhatKy phien={phienNhatKy}/>:<NoiDung chay={chay} tienTrinh={tienTrinh}/>}
 </>;
}

function NoiDung({chay,tienTrinh}:{chay:TrangThaiChay;tienTrinh:TienTrinhDongBo|null}){
 switch(chay.loai){
  case 'cho':return <pre className="muted">Chọn một hàm rồi bấm Chạy.</pre>;
  case 'dang_chay':return <><pre className="muted">Đang chạy {chay.ham}…</pre>
   {chay.ham==='syncMessages'&&tienTrinh&&<div className="tien-trinh" role="status">{moTaTienTrinh(tienTrinh)}</div>}</>;
  case 'xong':return <><div className="dau-kq"><b className="mono">{chay.ham}</b> · {chay.ms} ms</div><pre>{JSON.stringify(chay.ketQua,null,2)}</pre></>;
  case 'loi':return <><div className="dau-kq"><b className="mono">{chay.ham}</b></div><div className="loi" role="alert">{moTaLoi(chay.loi)}</div></>;
 }
}
