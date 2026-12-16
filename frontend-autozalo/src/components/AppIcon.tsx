/** Icon của ba ứng dụng (Product Planner, FlowDeck, AutoZalo): nút chuyển app và các dòng trong menu.
 *  Product Planner là logo thùng hàng (public/logo-planner.png, bản sao của logo trong frontend/public); FlowDeck và AutoZalo vẽ nét cùng độ dày. */
export type AppId='planner'|'flowdeck'|'autozalo';
export function AppIcon({id,className}:{id:AppId;className?:string}){
 if(id==='planner')return <img className={className} src="./logo-planner.png" alt="" aria-hidden="true"/>;
 return <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke={id==='flowdeck'?'#6366F1':'#0068FF'}
  strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
  {id==='flowdeck'
   ?<><rect x="2.5" y="3.5" width="7" height="6" rx="1.8"/><rect x="14.5" y="3.5" width="7" height="6" rx="1.8"/>
     <rect x="14.5" y="14.5" width="7" height="6" rx="1.8"/><path d="M9.5 6.5h5"/><path d="M6 9.5v4a4 4 0 0 0 4 4h4.5"/></>
   :<><path d="M3.5 7a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H12l-4.5 3.5V17h-1a3 3 0 0 1-3-3z"/>
     <path d="M13 7.2l-2.6 3.6h3.4l-2.6 3.6"/></>}
 </svg>;
}
