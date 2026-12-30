# frontend

Nguồn React/TypeScript của giao diện Product Planner. Bản build ra `../web`, là thư mục
`ProductPlanner.exe` phục vụ. **Không sửa file trong `../web` bằng tay** — lần build sau
ghi đè.

```
npm install     # một lần
npm run dev     # phát triển, cổng 5199, gọi API qua proxy tới app đang chạy (cổng 8760)
npm run build   # dựng bản chính thức vào ../web
npm test        # test Vitest (hành vi, hình học, điện thoại, thiết kế)
```

`npm run dev` cần backend chạy song song để có API: mở `ProductPlanner.exe` (hoặc
`ProductPlanner.exe server` nếu không cần cửa sổ) rồi vào cổng 5199.

| Thư mục | Chứa |
|---|---|
| `src/app/` | khung app, store (setting, thiết kế đang dùng) |
| `src/cockpit/` | trống xoay, thanh chọn khung, lăn chuột, Cài đặt |
| `src/features/` | bảy khung và các lớp nổi |
| `src/components/` | phần dùng chung (vỏ Panel, hoạ tiết, nền ảnh hoặc lưới, bộ lọc, nút Excel\|Clone) |
| `src/services/` | gọi API, lưu setting, định dạng số |
| `src/design/` | danh sách thiết kế, nạp file thiết kế, icon khung |
| `src/styles/tokens.css` | token màu gốc mọi thiết kế kế thừa, và khối màu của Cơ bản |
| `public/designs/` | màu của các thiết kế còn lại — xem mục *Thiết kế giao diện* trong `../README.md` |
| `public/bg/`, `public/fonts/` | ảnh nền, phông Playfair Display |

Node chỉ cần lúc sửa giao diện. Dùng app thì không cần cài Node — bản đã build nằm sẵn
trong `../web`.
