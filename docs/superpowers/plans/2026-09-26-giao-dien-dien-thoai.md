# Giao diện điện thoại — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]`.

**Goal:** ≤700px: chế độ phẳng, header 2 hàng, tab đáy, tấm Lọc, card toàn màn, Back đóng tấm, Tồn kho dạng card, ẩn Xuất/tick.
**Architecture:** `useNarrow()` + `useBackClose()` trong `frontend/src/services/`; Drum ép `blown` khi hẹp; phần còn lại là CSS trong khối `@media (max-width: 700px)` của từng file.
**Tech Stack:** React 19 + TS · CSS · Vitest · Playwright chụp kiểm
**Spec:** `docs/superpowers/specs/2026-09-26-giao-dien-dien-thoai-design.md`

## Global Constraints
- Điểm ngắt duy nhất 700px (`NARROW_QUERY = '(max-width: 700px)'`).
- Trên 700px không đổi hành vi: toàn bộ test hiện có xanh nguyên trạng.
- Không đổi `.top`/`.search`/`.drum__foot`/`.dnav` ở khối gốc (test H_CHROME đọc chúng) — mọi thay đổi nằm trong khối media.
- Mọi CSS dùng token có sẵn.

## Review Focus
1. Xoay ngang điện thoại (844×390) vượt 700px → về 3D trên màn thấp: ghi nhận, không xử lý (ngoài phạm vi) — kiểm ảnh chụp không vỡ.
2. Mở card rồi mở tấm Lọc chồng (không thể — card che) / Back hai lần liên tiếp: mỗi Back đóng đúng một tấm.
3. Đang bung (blown) trên máy tính rồi thu cửa sổ < 700 → phẳng; nới lại → trạng thái bung cũ giữ nguyên.
4. Bàn phím ảo iPhone đẩy khung: dùng `dvh`, không `vh`.
5. Tên model dài trong Tồn kho dạng card không đẩy số ra ngoài màn.

## Task 1: useNarrow, useBackClose, viewport-fit
Files: tạo `frontend/src/services/useNarrow.ts`, `useBackClose.ts`; `frontend/index.html`; `frontend/src/test/setup.ts` (helper `setNarrow`); `tests/test_giao_dien.py`.
- [ ] Test đỏ → cài → xanh → commit.

## Task 2: Drum phẳng + tab đáy
Files: `cockpit/Drum.tsx`, `cockpit/drum.css`, `test/app.test.tsx`.
- [ ] Test đỏ (hẹp: không có nút "Chỉnh hình học khung", mặt khác inert, bấm tab đổi khung) → cài → xanh → commit.

## Task 3: Header hai hàng
Files: `app/AppShell.tsx`, `app/shell.css`, `components/tailscale.css`.
- [ ] Clone có aria-label; CSS khối hẹp; test nguồn 16px → commit.

## Task 4: Tấm Lọc
Files: `components/FilterBar.tsx`, `components/filterbar.css`, test.
- [ ] Test đỏ (hẹp: chỉ nút "Lọc", mở tấm có 6 ô, đếm n, Back đóng) → cài → xanh → commit.

## Task 5: Kết quả/Tra nhiều mã/Tồn kho/Card
Files: `features/search/{ResultsPanel,LookupPanel}.tsx`, `features/stock/stock.css`, `features/search/card.css`, `app/App.tsx`, test.
- [ ] Test đỏ (hẹp: không Xuất, không tick; Back đóng card) → cài → xanh → commit.

## Task 6: Chụp kiểm, README, build
- [ ] Playwright 390/360 × sáng/tối × 4 khung + card: scrollWidth ≤ bề ngang, card trong màn; nhìn ảnh.
- [ ] README mục "Trên điện thoại"; số test; build; commit.
