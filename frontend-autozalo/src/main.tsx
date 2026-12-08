import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App,{apDungNen} from './App';
import './styles/app.css';
// Server nhúng setting vào trang (window.__ppSettings): đặt nền trước khi vẽ để không chớp nền sáng.
apDungNen((window as {__ppSettings?:Record<string,unknown>}).__ppSettings?.['ui.theme']);
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);
