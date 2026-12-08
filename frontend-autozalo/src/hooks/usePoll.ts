import {useEffect,useRef} from 'react';
import {goiApi} from '../services/api';

export const CHU_KY_HIEN=400,CHU_KY_AN=2000;

/** Gọi route `ten` lặp lại: 400 ms khi trang đang hiện, 2.000 ms khi ẩn (thu nhỏ, tab khác); ẩn rồi hiện lại thì gọi
 *  ngay. Mỗi vòng hẹn sau khi vòng trước xong (không chồng lời gọi). Lỗi tạm (app đang khởi động lại…) bỏ qua, vòng sau
 *  thử lại. `thamSo` đọc lại ở mỗi vòng (vd. `{since}` của `autozalo_poll`). */
export function usePoll(ten:string,khi:(data:unknown)=>void,thamSo:()=>unknown=()=>({})){
 const khiRef=useRef(khi);const thamSoRef=useRef(thamSo);
 useEffect(()=>{khiRef.current=khi;thamSoRef.current=thamSo});
 useEffect(()=>{
  let dung=false,dangGoi=false;let hen:ReturnType<typeof setTimeout>|undefined;
  const vong=async()=>{
   hen=undefined;dangGoi=true;
   try{const d=await goiApi(ten,thamSoRef.current());if(!dung)khiRef.current(d)}catch{/* thử lại ở vòng sau */}
   dangGoi=false;
   if(!dung)hen=setTimeout(()=>void vong(),document.visibilityState==='visible'?CHU_KY_HIEN:CHU_KY_AN);
  };
  const hienLai=()=>{
   if(dung||dangGoi||document.visibilityState!=='visible')return;
   clearTimeout(hen);void vong();
  };
  void vong();
  document.addEventListener('visibilitychange',hienLai);
  return()=>{dung=true;clearTimeout(hen);document.removeEventListener('visibilitychange',hienLai)};
 },[ten]);
}
