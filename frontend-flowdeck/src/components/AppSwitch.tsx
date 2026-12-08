import {useEffect,useRef,useState} from 'react';
import type {CSSProperties} from 'react';
import {createPortal} from 'react-dom';
import {laTaiMay} from '../services/trangThai';
import './appswitch.css';
export const dieuHuong={assign:(url:string)=>window.location.assign(url)};
// Cùng một mảng ở cả ba giao diện (Product Planner, FlowDeck, AutoZalo).
const apps=[{id:'planner',name:'Product Planner',url:'/'},{id:'flowdeck',name:'FlowDeck',url:'/flowdeck/'},{id:'autozalo',name:'AutoZalo',url:'/autozalo/'}] as const;
// Thanh công cụ FlowDeck cuộn ngang (overflow-y: hidden) nên menu không thể nằm trong nó:
// bị cắt mất phần dưới, và focus vào mục đang chọn cuộn cả thanh lên (trông như menu lộn
// ngược). Menu render ra body qua portal, `fixed` ngay dưới nút.
export function AppSwitch({hienTai,truocKhiDi}:{hienTai:typeof apps[number]['id'];truocKhiDi:()=>void|Promise<void>}) {
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[viTri,setViTri]=useState<CSSProperties>({});
 const root=useRef<HTMLDivElement>(null),button=useRef<HTMLButtonElement>(null),menu=useRef<HTMLDivElement>(null);
 const items=()=>Array.from(menu.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')??[]);
 useEffect(()=>{if(!open)return;
  const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!root.current?.contains(e.target)&&!menu.current?.contains(e.target))setOpen(false)};
  const close=()=>setOpen(false); // vị trí fixed không theo kịp khi cửa sổ đổi cỡ
  document.addEventListener('pointerdown',outside);window.addEventListener('resize',close);
  items().find(b=>b.getAttribute('aria-checked')==='true')?.focus({preventScroll:true});
  return()=>{document.removeEventListener('pointerdown',outside);window.removeEventListener('resize',close)}},[open]);
 if(!laTaiMay())return null;
 const toggle=()=>{
  if(!open){const r=button.current?.getBoundingClientRect();if(r)setViTri({position:'fixed',top:`${r.bottom+8}px`,left:`${r.left}px`})}
  setOpen(v=>!v);
 };
 const choose=async(app:typeof apps[number])=>{
  if(app.id===hienTai){setOpen(false);return}if(busy)return;setBusy(true);setError('');
  try{await truocKhiDi()}catch(e){setError(`Không lưu được thay đổi: ${String(e)}`);setBusy(false);return}
  try{await fetch('/api/ui_settings_set',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({values:{'ui.app':app.id}})})}catch{/* lựa chọn mở đầu có thể lưu lại ở lần sau */}
  dieuHuong.assign(app.url);
 };
 return <div className="app-switch" ref={root}>
  <button type="button" ref={button} aria-haspopup="menu" aria-expanded={open} onClick={toggle}>{apps.find(a=>a.id===hienTai)?.name} <span aria-hidden="true">▾</span></button>
  {open&&createPortal(<div className="app-switch-menu" role="menu" aria-label="Chuyển ứng dụng" ref={menu} style={viTri} onKeyDown={e=>{
   if(e.key==='Escape'){setOpen(false);button.current?.focus();e.preventDefault()}
   if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const list=items();const i=list.indexOf(document.activeElement as HTMLButtonElement);const n=e.key==='Home'?0:e.key==='End'?list.length-1:(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length;list[n]?.focus()}
  }}>{apps.map(app=><button type="button" role="menuitemradio" aria-checked={hienTai===app.id} disabled={busy} key={app.id} onClick={()=>void choose(app)}>{hienTai===app.id?'✓ ':''}{app.name}</button>)}{error&&<p role="alert">{error}</p>}</div>,document.body)}
 </div>;
}
