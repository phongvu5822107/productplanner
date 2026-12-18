import {useEffect,useId,useRef,useState} from 'react';
import {laTaiMay} from '../services/trangThai';
import {api} from '../services/api';
import {AppIcon} from './AppIcon';
import {di} from '@chung/chuyen-app';
import './appswitch.css';
export const dieuHuong={assign:(url:string)=>window.location.assign(url)};
// Cùng một mảng ở cả ba giao diện (Product Planner, FlowDeck, AutoZalo).
const apps=[{id:'planner',name:'Product Planner',moTa:'Danh mục · tồn kho · BOM',url:'/'},{id:'flowdeck',name:'FlowDeck',moTa:'Workflow dạng node',url:'/flowdeck/'},
 {id:'autozalo',name:'AutoZalo',moTa:'Sự kiện Zalo · thống kê',url:'/autozalo/'}] as const;
/** Icon của app đang mở là nút chuyển app (chấm mũi tên ở góc báo bấm được); menu liệt kê ba app kèm icon và mô tả.
 *  Từ xa (không phải tại máy) chỉ hiện icon, không bấm được. */
export function AppSwitch({hienTai,truocKhiDi}:{hienTai:typeof apps[number]['id'];truocKhiDi:()=>void|Promise<void>}) {
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const root=useRef<HTMLDivElement>(null),button=useRef<HTMLButtonElement>(null),id=useId();
 useEffect(()=>{if(!open)return;const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!root.current?.contains(e.target))setOpen(false)};document.addEventListener('pointerdown',outside);root.current?.querySelector<HTMLButtonElement>('[role="menuitemradio"][aria-checked="true"]')?.focus();return()=>document.removeEventListener('pointerdown',outside)},[open]);
 if(!laTaiMay())return <span className="app-switch app-switch--tinh"><AppIcon id={hienTai} className="app-switch__icon" goc/></span>;
 const choose=async(app:typeof apps[number])=>{
  if(app.id===hienTai){setOpen(false);return}if(busy)return;setBusy(true);setError('');
  try{await truocKhiDi()}catch(e){setError(`Không lưu được thay đổi: ${String(e)}`);setBusy(false);return}
  try{await api.uiSettingsSet({'ui.app':app.id})}catch{/* lựa chọn mở đầu có thể lưu lại ở lần sau */}
  await di('planner',app.id,app.url,url=>dieuHuong.assign(url));
 };
 return <div className="app-switch" ref={root}>
  <button type="button" className="app-switch__nut" ref={button} aria-haspopup="menu" aria-expanded={open}
   aria-label={`Chuyển ứng dụng (đang ở ${apps.find(a=>a.id===hienTai)?.name})`} title="Chuyển ứng dụng" onClick={()=>setOpen(v=>!v)}>
   <AppIcon id={hienTai} className="app-switch__icon" goc/>
   <span className="app-switch__mui" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></span>
  </button>
  {open&&<div role="menu" aria-label="Chuyển ứng dụng" onKeyDown={e=>{
   if(e.key==='Escape'){setOpen(false);button.current?.focus();e.preventDefault()}
   if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const items=Array.from(root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')??[]);const i=items.indexOf(document.activeElement as HTMLButtonElement);const n=e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items[n]?.focus()}
  }}>{apps.map(app=>{const chon=hienTai===app.id;return <button type="button" role="menuitemradio" aria-checked={chon} disabled={busy} key={app.id}
    aria-labelledby={`${id}-${app.id}-ten`} aria-describedby={`${id}-${app.id}-mt`} onClick={()=>void choose(app)}>
    <AppIcon id={app.id} className="app-switch__icon-nho"/>
    <span className="app-switch__chu"><span id={`${id}-${app.id}-ten`} className="app-switch__ten">{app.name}</span><span id={`${id}-${app.id}-mt`} className="app-switch__mo-ta">{app.moTa}</span></span>
    {chon&&<svg className="app-switch__dau" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>}
   </button>})}{error&&<p role="alert">{error}</p>}</div>}
 </div>;
}
