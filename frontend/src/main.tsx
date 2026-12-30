import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import './styles/global.css'
import { docThietKe } from './design/designs'
import { datNenSom, taiThietKe } from './design/loader'
import { khoiDong } from '@chung/chuyen-app'

// Hiệu ứng chuyển app: nhận khung chờ do script đầu <body> vẽ (nếu có), trước mọi lần chờ khác.
khoiDong('planner')

const root = document.getElementById('root')
if (!root) throw new Error('Không tìm thấy #root')

datNenSom()

// Chờ file thiết kế đã lưu tải xong rồi mới vẽ: khung hình đầu tiên đã đúng thiết kế,
// không nháy bản Cơ bản. Lỗi thì vẽ bằng Cơ bản (store tự rơi về khi file hỏng).
const id = docThietKe()
if (!(await taiThietKe(id))) console.warn(`Không tải được thiết kế ${id}, dùng Cơ bản`)

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
