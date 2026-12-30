import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {khoiDong} from '@chung/chuyen-app';
import App,{apDungNen} from './App';
import './styles/app.css';
// Server nhúng setting vào trang (window.__ppSettings). Script trong <head> của index.html đã đặt nền cho khung hình đầu; ở
// đây đặt lại trước khi vẽ, vì state nền của App đọc từ data-theme.
apDungNen((window as {__ppSettings?:Record<string,unknown>}).__ppSettings?.['ui.theme']);
// Hiệu ứng chuyển app: nhận khung chờ do script đầu <body> vẽ (nếu có), trước khi vẽ app.
khoiDong('autozalo');
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);
