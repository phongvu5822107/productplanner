import {useEffect,useState} from 'react';
import {az} from '../services/api';
import type {CaiDat as CaiDatAz,DanhMuc} from '../services/types';

/** Hộp Cài đặt: khoá theo nhóm (Đọc luôn mở; mọi nhóm ghi, cả Gửi tin/file từ R11, mở bằng cách gõ đúng tên nhóm, so
 *  theo NFC để bộ gõ kiểu tổ hợp cũng khớp; khoá lại không cần gõ), giới hạn tần suất, shortcut Chrome Automating, lưu sự kiện,
 *  công tắc Tự bù tin lỡ (P5; chỉ bật được khi đang lưu sự kiện) và nút Xoá dữ liệu đồng bộ (bấm hai lần). Đổi khoá thì gọi
 *  `onDoiKhoa` để tải lại danh mục (trạng thái từng hàm đổi theo). */
/** Chuẩn hoá chuỗi gõ tay để so tên nhóm: bỏ khoảng trắng hai đầu, dạng NFC. */
const nfc=(s:string)=>s.trim().normalize('NFC');

export function CaiDat({dm,cong,onDong,onDoiKhoa}:{dm:DanhMuc|null;cong:number|undefined;onDong:()=>void;onDoiKhoa:()=>void}){
 const [cd,setCd]=useState<CaiDatAz|null>(null);const [loi,setLoi]=useState('');
 const [dangGo,setDangGo]=useState<string|null>(null);const [go,setGo]=useState('');
 const [xacNhanXoa,setXacNhanXoa]=useState(false);const [daXoa,setDaXoa]=useState('');
 useEffect(()=>{az.caiDatGet().then(setCd,(e:Error)=>setLoi(e.message))},[]);
 const dem=(ma:string)=>dm?.ham.filter(h=>h.khoa===ma).length??0;
 const ghi=async(khoa:string,giaTri:unknown,xacNhan?:string)=>{
  try{setCd(await az.caiDatSet(khoa,giaTri,xacNhan));setLoi('');return true}catch(e){setLoi((e as Error).message);return false}
 };
 // Xoá dữ liệu đồng bộ: bấm lần đầu đổi nút thành "Bấm lần nữa để xoá", lần hai mới xoá
 const xoaDongBo=async()=>{
  if(!xacNhanXoa){setXacNhanXoa(true);setDaXoa('');return}
  setXacNhanXoa(false);
  try{const r=await az.dongBoXoa();setDaXoa(`Đã xoá ${r.da_xoa.lan} lần đồng bộ, ${r.da_xoa.hoi_thoai} hội thoại, ${r.da_xoa.tin} tin`);setLoi('')}
  catch(e){setLoi((e as Error).message)}
 };
 const moc=Object.entries(cd?.bu?.moc??{});
 const moKhoa=async(ma:string)=>{if(await ghi(`mo_khoa.${ma}`,true,nfc(go))){setDangGo(null);setGo('');onDoiKhoa()}};
 const khoaLai=async(ma:string)=>{if(await ghi(`mo_khoa.${ma}`,false))onDoiKhoa()};
 const o=(khoa:string,nhan:string,giaTri:number|string,so:boolean)=><label className="dong" key={khoa}>
  <span className="sp">{nhan}</span>
  <input key={String(giaTri)} defaultValue={giaTri} type={so?'number':'text'} className={so?'o-so':'mono'}
   onBlur={e=>{const v=e.target.value.trim();if(v!==String(giaTri))void ghi(khoa,so?Number(v):v)}}/>
 </label>;
 return <div className="lop mo" onClick={e=>{if(e.target===e.currentTarget)onDong()}}>
  <div className="hop" role="dialog" aria-modal="true" aria-label="Cài đặt AutoZalo">
   <h2>Cài đặt AutoZalo</h2>
   <div className="muted">Khoá theo nhóm (mức B). Mở một nhóm phải gõ đúng tên nhóm; nhóm Phá huỷ còn hỏi lại tên hàm ở mỗi lần gọi.</div>
   {loi&&<div className="loi" role="alert">{loi}</div>}
   {!cd?<div className="muted trong">Đang tải…</div>:<>
    <div className="dong">
     <button type="button" role="switch" aria-checked="true" aria-label="Đọc" className="sw on" disabled/>
     <span className="k" style={{background:'var(--doc)'}}>Đọc</span><span className="sp">{dem('doc')} hàm</span><span className="muted">luôn mở</span>
    </div>
    {cd.nhom_khoa.map(n=>{
     const mo=cd.mo_khoa[n.ma]===true;
     return <div key={n.ma}>
      <div className="dong">
       <button type="button" role="switch" aria-checked={mo} aria-label={n.nhan} className={`sw${mo?' on':''}`}
        onClick={()=>{if(mo)void khoaLai(n.ma);else{setDangGo(dangGo===n.ma?null:n.ma);setGo('')}}}/>
       <span className="k" style={{background:`var(--${n.ma})`}}>{n.nhan}</span><span className="sp">{dem(n.ma)} hàm</span>
       <span className="muted">{mo?'đang mở':'đang khoá'}</span>
      </div>
      {dangGo===n.ma&&<div className="go-ten">
       <label htmlFor={`go-${n.ma}`}>Gõ đúng "{n.nhan}" để mở nhóm này</label>
       <input id={`go-${n.ma}`} autoComplete="off" value={go} onChange={e=>setGo(e.target.value)}/>
       <button type="button" className="btn chinh" disabled={nfc(go)!==nfc(n.nhan)} onClick={()=>void moKhoa(n.ma)}>Mở khoá</button>
       <button type="button" className="btn" onClick={()=>setDangGo(null)}>Thôi</button>
      </div>}
     </div>;
    })}
    <h2 className="muc">Giới hạn tần suất</h2>
    {o('gioi_han.moi_giay','Chung: số lời gọi mỗi giây',cd.gioi_han.moi_giay,true)}
    {o('gioi_han.don_toi_da','Chung: dồn tối đa',cd.gioi_han.don_toi_da,true)}
    {o('gioi_han.tra_sdt_moi_gio','Tra số điện thoại (findUser, findUserByUsername, getMultiUsersByPhones): lần mỗi giờ',cd.gioi_han.tra_sdt_moi_gio,true)}
    <h2 className="muc">Chrome Automating</h2>
    {o('chrome.shortcut','Shortcut (trống = mặc định Auto\\automation_erp\\Automating - Chrome.lnk)',cd.chrome.shortcut??'',false)}
    <div className="dong"><span className="sp">Cổng CDP</span><input className="o-so" value={cong??9222} disabled readOnly/></div>
    <h2 className="muc">Sự kiện</h2>
    <div className="dong">
     <button type="button" role="switch" aria-checked={cd.luu_su_kien} aria-label="Lưu sự kiện" className={`sw${cd.luu_su_kien?' on':''}`}
      onClick={()=>void ghi('luu_su_kien',!cd.luu_su_kien)}/>
     <span className="sp">Lưu sự kiện vào autozalo.db (giữ 30 ngày / 50.000 dòng)</span>
    </div>
    <h2 className="muc">Bù tin lỡ</h2>
    <div className="dong">
     <button type="button" role="switch" aria-checked={cd.bu.bat} aria-label="Tự bù tin lỡ khi nối lại tab" className={`sw${cd.bu.bat?' on':''}`}
      disabled={!cd.luu_su_kien} onClick={()=>void ghi('bu.bat',!cd.bu.bat)}/>
     <span className="sp">Tự bù tin lỡ khi nối lại tab: xin Zalo gửi lại tin và bày tỏ từ mốc đã ghi (mỗi lần có khoá mới)</span>
     {!cd.luu_su_kien&&<span className="muted">Bật Lưu sự kiện trước</span>}
    </div>
    <div className="dong"><span className="sp">Mốc đã ghi</span>
     <span className="mono muted">{moc.length?moc.map(([k,v])=>`${k}: ${v}`).join(' · '):'chưa có'}</span>
    </div>
    <h2 className="muc">Đồng bộ từ điện thoại</h2>
    <div className="dong">
     <span className="sp">Dữ liệu syncMessages giữ trong autozalo.db tới khi xoá (không dựng lại được nếu điện thoại không còn tin)</span>
     <button type="button" className={`btn${xacNhanXoa?' nguy':''}`} onClick={()=>void xoaDongBo()}>
      {xacNhanXoa?'Bấm lần nữa để xoá':'Xoá dữ liệu đồng bộ'}</button>
    </div>
    {daXoa&&<div className="muted">{daXoa}</div>}
   </>}
   <div className="nut-cuoi"><button type="button" className="btn" onClick={onDong}>Đóng</button></div>
  </div>
 </div>;
}
