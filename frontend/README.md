# frontend

Nguồn React/TypeScript của Product Planner. Bản build ra `../web`, là thư mục
mà server Python phục vụ. **Không sửa file trong `../web` bằng tay** — lần
build sau sẽ ghi đè.

```
npm install     # một lần
npm run dev     # phát triển, cổng 5199, gọi API qua proxy tới tool đang chạy
npm run build   # dựng bản chính thức vào ../web
npm test        # 208 test Vitest (hành vi, hình học, điện thoại)
```

`npm run dev` cần tool Python chạy song song để có API. Cách nhanh nhất là mở
`ProductPlanner.pyw` rồi vào cổng 5199 thay vì cổng của tool.

Node chỉ cần lúc phát triển. Người dùng cuối không cần cài Node — họ chỉ chạy
`ProductPlanner.pyw` và dùng bản đã build sẵn trong `../web`.
