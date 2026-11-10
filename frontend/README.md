# frontend

Nguồn React/TypeScript của giao diện Product Planner. Bản build ra `../web`, là thư mục
`ProductPlanner.exe` phục vụ. **Không sửa file trong `../web` bằng tay** — lần build sau
ghi đè.

```
npm install     # một lần
npm run dev     # phát triển, cổng 5199, gọi API qua proxy tới app đang chạy (cổng 8760)
npm run build   # dựng bản chính thức vào ../web
npm test        # test Vitest (hành vi, hình học, điện thoại)
```

`npm run dev` cần backend chạy song song để có API: mở `ProductPlanner.exe` (hoặc
`ProductPlanner.exe server` nếu không cần cửa sổ) rồi vào cổng 5199.

Node chỉ cần lúc sửa giao diện. Dùng app thì không cần cài Node — bản đã build nằm sẵn
trong `../web`.
