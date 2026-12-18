import React from 'react'
import { createRoot } from 'react-dom/client'
import { khoiDong } from '@chung/chuyen-app'
import App from './App'
import 'reactflow/dist/style.css'
import './styles/global.css'
// Hiệu ứng chuyển app: nhận khung chờ do script đầu <body> vẽ (nếu có), trước khi vẽ app.
khoiDong('flowdeck')
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>)
