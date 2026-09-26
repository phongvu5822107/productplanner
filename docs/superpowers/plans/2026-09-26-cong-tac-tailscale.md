# Công tắc Tailscale — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]`.

**Goal:** Công tắc bật/tắt truy cập từ xa qua Tailscale + nút copy link, chỉ trên máy chạy tool; đóng cửa sổ thì ngắt.
**Architecture:** Hàm Tailscale trong `app/api.py` (không module riêng), ba route LOCAL_ONLY chạy ngoài khoá DB và bị chặn khi request đi qua `tailscale serve`; `desktop.py` gọi `api.tailscale_close()` sau khi cửa sổ đóng; React `TailscaleSwitch` trên thanh trên.
**Tech Stack:** Python 3.10 subprocess · React 19 + TS · unittest · Vitest
**Spec:** `docs/superpowers/specs/2026-09-26-cong-tac-tailscale-design.md`

## Global Constraints
- Gọi đúng lệnh `tailscale` trong PATH; không tự tìm/mở `tailscale.exe`.
- `subprocess` luôn `creationflags=CREATE_NO_WINDOW` (0 ngoài Windows), luôn có timeout.
- Ba route Tailscale không bao giờ chạy trong `_LOCK`.
- Chuỗi hiển thị tiếng Việt. Không xoá file trong thư mục người dùng.

## Review Focus
1. `tailscale up` treo chờ đăng nhập → phải kiểm NeedsLogin TRƯỚC khi gọi up; timeout vẫn là lưới cuối. *Task 1.*
2. `tailscale serve --bg` treo chờ bật HTTPS → TimeoutExpired mang output một phần; lấy link bật từ đó. *Task 1.*
3. Request qua `tailscale serve` tắt công tắc từ xa → 403. *Task 2.*
4. Đóng cửa sổ khi Tailscale không cài / không chạy → không được treo hay ném lỗi làm hỏng thoát. *Task 3.*
5. Người dùng tắt Tailscale ở khay khi công tắc đang bật → lần dò kế: công tắc tắt + popup. *Task 4.*

## Task 1: Hàm Tailscale trong api.py
Files: `app/api.py`, tạo `tests/test_tailscale.py`.
Produces: `api.tailscale_status(conn,p)->{"on","url","problem"}`, `api.tailscale_on(conn,p)->{"on":True,"url"}|{"error"}`, `api.tailscale_off(conn,p)->{"on":False}|{"error"}`, `api.tailscale_close()->None`, `api.LOCAL_ONLY`, `api._ts_run(args, timeout)->(code,out,err)` (ném FileNotFoundError / subprocess.TimeoutExpired).
- [ ] Test đỏ: giả lập `_ts_run` theo bảng lệnh → kiểm từng nhánh (running+serve → on; daemon không chạy → problem "Tailscale chưa mở"; NeedsLogin; không có lệnh; Stopped → gọi up rồi serve; up báo non-default flags → chạy lại dòng gợi ý; serve timeout có link → error chứa link; off gọi `serve reset` rồi `down`; close chỉ chạy khi đang chia sẻ, nuốt lỗi).
- [ ] Cài đặt, xanh, commit.

## Task 2: server.py — LOCAL_ONLY
Files: `app/server.py`, `tests/test_server.py`.
- [ ] Test đỏ: POST `tailscale_status` kèm header `Tailscale-User-Login` → 403; không header → 200; handler chạy khi `_LOCK` đang bị giữ (không chờ khoá).
- [ ] Cài đặt, xanh, commit.

## Task 3: desktop.py — ngắt khi đóng
Files: `app/desktop.py`, `tests/test_desktop.py`.
- [ ] Test đỏ: `main(open_window=giả)` → sau khi cửa sổ đóng gọi `api.tailscale_close` TRƯỚC `server.stop`; close ném lỗi vẫn thoát 0.
- [ ] Cài đặt, xanh, commit.

## Task 4: Giao diện
Files: `frontend/src/services/{types,api}.ts`, tạo `frontend/src/components/TailscaleSwitch.tsx` + `tailscale.css`, `frontend/src/app/AppShell.tsx`, `frontend/src/test/{server.ts,app.test.tsx}`.
- [ ] Test đỏ (Vitest): công tắc tắt, nút copy disabled; bật → gọi `tailscale_on`, công tắc bật, copy ghi clipboard + toast; bật lỗi → popup "Tailscale không kết nối" + lý do, công tắc về tắt; tắt → `tailscale_off`; `tailscale_status` 403 → không có công tắc; đang bật mà lần dò trả off + problem → popup.
- [ ] Cài đặt, xanh (tsc + vitest), commit.

## Task 5: README, build, commit
- [ ] README: mục "Truy cập từ xa (Tailscale)" + checklist thử tay; cập nhật số test.
- [ ] Build `web/`, asset cũ vào `to_delete/`, commit.
