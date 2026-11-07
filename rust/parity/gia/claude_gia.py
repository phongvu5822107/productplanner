"""`claude` GIẢ, tất định, cho bộ so khớp HTTP (nhóm p4_bom) — hai bản gọi qua PP_CLAUDE.

Không mạng, không ghi file. Trả lời chỉ phụ thuộc lời nhắn ở stdin (hai bản gửi lời nhắn trùng
từng byte — golden Task 25), nên kết quả hai bên phải giống hệt:
  --version → 2.1.300 · auth status → đã đăng nhập
  đọc ảnh/PDF (stdin {"file": …}) → hai dòng + một cảnh báo
  chấm: dòng có mã script → "giu"; không mã mà có ứng viên → "doi" sang ứng viên đầu; còn lại
  → "khong_co"; thêm một dòng sau dòng cần chấm đầu tiên (ứng viên đầu, SL 2); bài học: ghi_nho
  hợp lệ (tên dòng đầu → ứng viên đầu) + một bài mac_dinh sai kiểu (bị loại, ghi vào lỗi);
  lời nhắn có chữ "CHẬM" → ngủ 3 s trước khi trả (để thử huỷ / đang chạy thì từ chối).
"""
import json
import sys
import time

args = sys.argv[1:]
if args[:1] == ["--version"]:
    print("2.1.300 (Claude Code)")
    sys.exit(0)
if args[:2] == ["auth", "status"]:
    print(json.dumps({"loggedIn": True, "authMethod": "claude.ai"}))
    sys.exit(0)
vao = sys.stdin.buffer.read().decode("utf-8")
if "CHẬM" in vao:
    time.sleep(3)
try:
    j = json.loads(vao)
except ValueError:
    j = {}
if isinstance(j, dict) and "file" in j:
    kq = {"dong": [{"ten": "MCB 4P 32A 10kA", "ma": "", "hang": "Tengen", "dvt": "cái", "sl": 2},
                   {"ten": "Contactor 1250A", "ma": "TGCO03-1250A", "hang": "", "dvt": "cái", "sl": "1"}],
          "canh_bao": [{"stt": 2, "noi_dung": "SL mờ (giả)"}]}
else:
    dong, them, bai = [], [], []
    for c in (j.get("can_cham") or []) if isinstance(j, dict) else []:
        uv = c.get("ung_vien") or []
        if c.get("ma_script"):
            dong.append({"stt": c["stt"], "ket_luan": "giu", "ly_do": "khớp thông số"})
        elif uv:
            dong.append({"stt": c["stt"], "ket_luan": "doi", "sku_id": uv[0]["sku_id"], "ly_do": "gần nhất"})
        else:
            dong.append({"stt": c["stt"], "ket_luan": "khong_co", "ly_do": "danh mục không có"})
        if len(dong) == 1 and uv:
            them.append({"sau_stt": c["stt"], "sku_id": uv[0]["sku_id"], "sl": 2, "ly_do": "thiếu (giả)"})
            bai.append({"loai": "ghi_nho", "khoa": c["ten"], "gia_tri": uv[0]["sku_id"], "ly_do": "giả",
                        "bang_chung": [c["stt"]]})
            bai.append({"loai": "mac_dinh", "khoa": "MCCB.a", "gia_tri": "abc", "ly_do": "sai kiểu", "bang_chung": []})
    kq = {"dong": dong, "them": them, "bai_hoc": bai, "nhan_xet": f"giả: {len(dong)} dòng"}
out = {"type": "result", "is_error": False, "total_cost_usd": 0.0123, "result": "xong", "structured_output": kq}
sys.stdout.buffer.write((json.dumps(out, ensure_ascii=False) + "\n").encode("utf-8"))
