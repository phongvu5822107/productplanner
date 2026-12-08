import {useEffect,useRef,useState} from 'react';
import {laTaiMay} from '../services/trangThai';
import {api} from '../services/api';
import './appswitch.css';
export const dieuHuong={assign:(url:string)=>window.location.assign(url)};
// Cùng một mảng ở cả ba giao diện (Product Planner, FlowDeck, AutoZalo).
const apps=[{id:'planner',name:'Product Planner',url:'/'},{id:'flowdeck',name:'FlowDeck',url:'/flowdeck/'},{id:'autozalo',name:'AutoZalo',url:'/autozalo/'}] as const;
export function AppSwitch({hienTai,truocKhiDi}:{hienTai:typeof apps[number]['id'];truocKhiDi:()=>void|Promise<void>}) {
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const root=useRef<HTMLDivElement>(null),button=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!open)return;const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!root.current?.contains(e.target))setOpen(false)};document.addEventListener('pointerdown',outside);root.current?.querySelector<HTMLButtonElement>('[role="menuitemradio"][aria-checked="true"]')?.focus();return()=>document.removeEventListener('pointerdown',outside)},[open]);
 if(!laTaiMay())return null;
 const choose=async(app:typeof apps[number])=>{
  if(app.id===hienTai){setOpen(false);return}if(busy)return;setBusy(true);setError('');
  try{await truocKhiDi()}catch(e){setError(`Không lưu được thay đổi: ${String(e)}`);setBusy(false);return}
  try{await api.uiSettingsSet({'ui.app':app.id})}catch{/* lựa chọn mở đầu có thể lưu lại ở lần sau */}
  dieuHuong.assign(app.url);
 };
 return <div className="app-switch" ref={root}>
  <button type="button" ref={button} aria-haspopup="menu" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{apps.find(a=>a.id===hienTai)?.name} <span aria-hidden="true">▾</span></button>
  {open&&<div role="menu" aria-label="Chuyển ứng dụng" onKeyDown={e=>{
   if(e.key==='Escape'){setOpen(false);button.current?.focus();e.preventDefault()}
   if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const items=Array.from(root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')??[]);const i=items.indexOf(document.activeElement as HTMLButtonElement);const n=e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items[n]?.focus()}
  }}>{apps.map(app=><button type="button" role="menuitemradio" aria-checked={hienTai===app.id} disabled={busy} key={app.id} onClick={()=>void choose(app)}>{hienTai===app.id?'✓ ':''}{app.name}</button>)}{error&&<p role="alert">{error}</p>}</div>}
 </div>;
}
