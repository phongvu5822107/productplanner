/** Icon của ba ứng dụng (Product Planner, FlowDeck, AutoZalo): nút chuyển app, các dòng trong menu, và icon bay của
 *  hiệu ứng chuyển app — cùng một bản vẽ nét (ICON_SVG, hằng của module dùng chung, không phải dữ liệu ngoài).
 *  `goc`: đây là icon góc mà icon bay đáp vào. */
import { ICON_SVG } from '@chung/chuyen-app';
export type AppId='planner'|'flowdeck'|'autozalo';
export function AppIcon({id,className,goc}:{id:AppId;className?:string;goc?:boolean}){
 return <span className={className} aria-hidden="true" data-vfx-icon-goc={goc?'':undefined} dangerouslySetInnerHTML={{__html:ICON_SVG[id]}}/>;
}
