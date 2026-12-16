/** Tuỳ chọn WebGL của hai lớp vẽ (spec mục 1, ràng buộc CPU): không khử răng cưa MSAA (shader đã làm mịn bằng
 *  smoothstep), không depth/stencil buffer, xin GPU tiết kiệm điện. Máy chỉ có WebGL chạy bằng phần mềm (không GPU) thì
 *  không tạo được ngữ cảnh → LopVe bỏ canvas, giữ nền CSS, thay vì ngốn CPU cả ngày. */
export const TUY_CHON_GL={alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,
 powerPreference:'low-power',failIfMajorPerformanceCaveat:true} as const;
/** Khung/giây tối đa của từng lớp: nền trôi rất chậm nên 15 là đủ; viền kim loại có vệt sáng chạy qua nên 30. */
export const FPS_LOP={nen:15,kim_loai:30} as const;

type MoiTruong={raf:(f:(t:number)=>void)=>number;huyRaf:(id:number)=>void;an:()=>boolean};

/** Lịch vẽ một lớp. Tĩnh (`prefers-reduced-motion`) thì vẽ một khung lúc đầu và vẽ lại sau mỗi lần đổi cỡ (đổi cỡ xoá
 *  canvas). Động thì vẽ theo requestAnimationFrame, tối đa `fps` khung/giây, bỏ qua khi trang ẩn hoặc đang tạm dừng
 *  (vd. lớp phủ Hàm zca-js che nền). */
export function lichVe(ve:()=>void,fps:number,tinh:boolean,mt:MoiTruong){
 const khoang=1000/fps-1;
 let id=0;let truoc=-Infinity;let dung=false;let con=true;
 const vong=(t:number)=>{
  if(!con)return;
  if(!dung&&!mt.an()&&t-truoc>=khoang){truoc=t;ve()}
  id=mt.raf(vong);
 };
 if(tinh)ve();else id=mt.raf(vong);
 return {
  doiCo:()=>{if(tinh)ve()},
  tamDung:(d:boolean)=>{dung=d},
  huy:()=>{con=false;mt.huyRaf(id)},
 };
}
