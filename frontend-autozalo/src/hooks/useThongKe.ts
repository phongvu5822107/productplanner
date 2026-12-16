import {useEffect,useRef,useState} from 'react';
import {az} from '../services/api';
import type {ThongKe} from '../services/types';

const CHO_KHI_DOI=5000;const MOI_PHUT=60_000;

/** Thống kê của dashboard (route `autozalo_thong_ke`): đọc khi mở; khi `tinMoi` đổi thì đọc lại sau tối đa 5 s (các lần
 *  đổi trong lúc chờ gộp làm một); thêm một lần mỗi 60 s (qua nửa đêm thì "Tin hôm nay" sang ngày mới trong vòng 60 s).
 *  Lỗi đọc thì giữ số cũ, trả `loi`. */
export function useThongKe(tinMoi:number):{tk:ThongKe|null;loi:string}{
 const [tk,setTk]=useState<ThongKe|null>(null);const [loi,setLoi]=useState('');
 const doc=useRef<()=>void>(()=>{});const hen=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>{
  let con=true;
  doc.current=()=>{az.thongKe().then(t=>{if(con){setTk(t);setLoi('')}},(e:Error)=>{if(con)setLoi(e.message)})};
  doc.current();
  const moiPhut=setInterval(()=>doc.current(),MOI_PHUT);
  return()=>{con=false;clearInterval(moiPhut);if(hen.current!==null){clearTimeout(hen.current);hen.current=null}};
 },[]);
 // so với giá trị trước (không dùng cờ "lần đầu") để StrictMode chạy effect hai lần cũng không hẹn thừa
 const truoc=useRef(tinMoi);
 useEffect(()=>{
  if(truoc.current===tinMoi)return;truoc.current=tinMoi;
  if(hen.current!==null)return;
  hen.current=setTimeout(()=>{hen.current=null;doc.current()},CHO_KHI_DOI);
 },[tinMoi]);
 return {tk,loi};
}
