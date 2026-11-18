# Golden FlowDeck 1.0

Nguồn: `FlowDeck/tests/golden/out`, nhánh `golden`, commit
`34eea223c86d96ba1c58543b37d64588758d1ec5`.

14 file được ghi từ engine Electron thật: 13 workflow và 76 ca cho 9 hàm.
**không sửa tay**. Đổi fixture tại FlowDeck, ghi lại bằng engine rồi sao chép.

```powershell
npx electron . --golden tests/golden tests/golden/out
npx electron . --golden tests/golden tests/golden/out-repeat
git diff --no-index -- tests/golden/out tests/golden/out-repeat
```

Hai lần ghi trên Windows cho kết quả bằng nhau (exit 0, không có diff).
Python phải có trên PATH. Dữ liệu spawn giữ nguyên lệnh Windows và CRLF;
`app_shell` thực sự dùng `cmd.exe /c`, với `shell: false` trong spawn Node.

Mỗi ca hàm gồm `id`, `args`, `result` hoặc `error`. Hàm test `cases` trả cặp
(`args`, `result`), hoặc (`args`, `{"error": thông_báo}`) nếu engine ném lỗi.
`doc_golden` thay `<FIX>` thành `/fix`. Ngày lịch ghi theo giờ cục bộ không
có offset và ca kiểm lịch truyền `now` cố định.
