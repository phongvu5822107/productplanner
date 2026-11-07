"""Corpus so khớp HTTP nhóm p4_bom (Task 26, bom_learn Task 27): khung Bốc BOM — mọi route bom_*.

  python3 rust/parity/gen/tao_corpus_p4_bom.py   (từ gốc repo) → rust/parity/corpus/p4_bom.jsonl

Hai bên chạy với Claude GIẢ tất định (rust/parity/gia/claude_gia.py qua PP_CLAUDE). Ca chạy nền
dùng "cho": hỏi bom_status tới khi xong rồi so trạng thái cuối; mỗi ca ghi so cả bom.db và file
Excel kết quả (ô giờ của sheet Tóm tắt chỉ so khuôn). Danh mục: master mẫu của bộ so khớp
(40 mã Tengen: MCB TGB1N, MCCB TGM1N, ACB, Contactor, Relay).
"""
import base64
import io
import json
import pathlib
import sys

import openpyxl

GOC = pathlib.Path(__file__).resolve().parents[3]
RA = GOC / "rust" / "parity" / "corpus" / "p4_bom.jsonl"

XONG = {"route": "bom_status", "con_tro": "/buoc", "ket_thuc": ["xong", "loi", "huy"], "mien": ["/giay"]}
CHAM = {"route": "bom_status", "con_tro": "/buoc", "ket_thuc": ["cham", "xong", "loi", "huy"], "mien": ["/giay"]}
RANH = {"route": "bom_status", "con_tro": "/buoc", "ket_thuc": ["ranh"], "mien": ["/giay"]}
TS = {"Tailscale-User-Login": "phong@example.com"}


def b64(b):
    return base64.b64encode(b).decode()


def xlsx(rows):
    wb = openpyxl.Workbook()
    ws = wb.active
    for r in rows:
        ws.append(list(r))
    f = io.BytesIO()
    wb.save(f)
    return f.getvalue()


CSV_A = ("Tên,Mã,SL\nMCB 4P 32A 10kA,,4\nMCCB 2P 25A 50kA,,2\nContactor 1250A,TGCO03-1250A,1\nCông tơ 3P,,1\n"
         "ACB 3P 1250A,,1\nRelay nhiệt 1-4A,,3\nMCB 1P 63A,TGB1N-63 1P C63,10\n")
CSV_CO_KIEM = "Tên,SL\nMCB 4P 32A 10kA,4\nCông tơ 3P,1\nMCCB 3P 100A,2\n"
CHU = "MCB 4P 32A 10kA\t4\nMCCB 3P 100A 10kA\tTGM1N-100M/3P 100A\t2\nĐÈN BÁO PHA\t\t3\nCông tơ 3P\t1"
CHAM_CHAM = "MCB 4P 32A 10kA CHẬM\t4\nCông tơ 3P\t1\nMCCB 3P 100A\t2"
XLSX_B = xlsx([("STT", "Tên thiết bị", "Mã", "Hãng", "ĐVT", "SL"),
               (None, "TỦ ĐIỆN MSB", None, None, None, None),
               (1, "MCB 4P 32A 10kA", "", "Tengen", "cái", 4),
               (2, "Aptomat khối 2P 25A", "TGM1N-25M/2P 25A", "Tengen", "cái", 2),
               (3, "=1+1 Contactor 1250A 220VAC", None, None, "cái", "1,5"),
               (4, "Công tơ 3P", None, None, "cái", None),
               (None, "TỦ ĐIỆN ĐIỀU KHIỂN", None, None, None, None),
               (5, "ACB 2P 250A", None, "Tengen", "bộ", 1),
               (6, "Relay 160-322A", None, None, "cái", 3)])
PNG = b"\x89PNG\r\n\x1a\n" + bytes(range(64))


def file_hoc(dong, lan_chay="#1"):
    """File kết quả BOM người dùng đã sửa: đủ tiêu đề cột, STT + Mã Tengen, Tóm tắt có Lần chạy."""
    sys.path.insert(0, str(GOC))
    from app.bom import xuat
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "BOM"
    ws.append([c for c, _ in xuat.COT])
    for stt, ma in dong:
        ws.append([stt, None, None, None, None, None, ma])
    wb.create_sheet("Tóm tắt").append(["Lần chạy", lan_chay])
    f = io.BytesIO()
    wb.save(f)
    return f.getvalue()


HOC = file_hoc([(1, "TGB1N-63 4P C25"), (2, "KHONG-CO-MA"), (3, " tgco08-1250a "), ("3a", "TGB1N-63 4P C25"), (7, None)])


def bat_dau(**p):
    return {"cham_toan_bo": False, "model": "sonnet", "effort": "medium", **p}


def chay(p, cho=XONG):
    """Một bom_start + chờ xong (phần tử của "truoc")."""
    return {"route": "bom_start", "payload": bat_dau(**p), "cho": cho}


CSV_TAT = {"ten_file": "bom.csv", "du_lieu_b64": b64(CSV_A.encode()), "dung_claude": False}
CSV_BAT = {"ten_file": "Báo giá A.csv", "du_lieu_b64": b64(CSV_CO_KIEM.encode())}


def ca_doc():
    """Ca chỉ đọc (một cặp server chung): không bắt đầu lần chạy, không ghi DB."""
    ds = [
        ("bom_check", {}), ("bom_status rảnh", "bom_status", {}), ("bom_cancel khi rảnh", "bom_cancel", {}),
        ("bom_lessons tất cả", "bom_lessons", {}), ("bom_lessons đã duyệt", "bom_lessons", {"status": "da_duyet"}),
        ("bom_lessons chờ duyệt rỗng", "bom_lessons", {"status": "cho_duyet"}),
        ("bom_lessons status số", "bom_lessons", {"status": 5}), ("bom_lessons status list", "bom_lessons", {"status": [1]}),
        ("bom_history rỗng", "bom_history", {}),
        ("bom_codes TGB1N", "bom_codes", {"q": "TGB1N"}), ("bom_codes khoảng trắng", "bom_codes", {"q": "  "}),
        ("bom_codes số", "bom_codes", {"q": 63}), ("bom_codes không có", "bom_codes", {"q": "khong-co-ma"}),
        ("bom_open tên lạ", "bom_open", {"file": "x.txt"}),
        ("bom_open kiểu lạ", "bom_open", {"file": "BOM_a_261003.xlsx", "kieu": "xoa"}),
        ("bom_open file không có", "bom_open", {"file": "BOM_a_261003.xlsx"}),
        ("bom_open thư mục file không có", "bom_open", {"file": "BOM_a_261003.xlsx", "kieu": "thu_muc"}),
        ("bom_claude_login", "bom_claude_login", {}),
        ("bom_start không đầu vào", "bom_start", bat_dau()),
        ("bom_start chữ toàn khoảng trắng", "bom_start", bat_dau(chu="   \n\t\n")),
        ("bom_start cả file cả chữ", "bom_start", bat_dau(ten_file="a.csv", du_lieu_b64=b64(b"x"), chu="y")),
        ("bom_start đuôi lạ", "bom_start", bat_dau(ten_file="a.docx", du_lieu_b64=b64(b"x"))),
        ("bom_start không đuôi", "bom_start", bat_dau(ten_file="bom", du_lieu_b64=b64(b"x"))),
        ("bom_start base64 hỏng", "bom_start", bat_dau(ten_file="a.csv", du_lieu_b64="@@@")),
        ("bom_start base64 thiếu đệm", "bom_start", bat_dau(ten_file="a.csv", du_lieu_b64="QQ")),
        ("bom_start base64 số", "bom_start", bat_dau(ten_file="a.csv", du_lieu_b64=5)),
        ("bom_start file rỗng", "bom_start", bat_dau(ten_file="a.csv", du_lieu_b64="")),
        ("bom_start thiếu tên file", "bom_start", bat_dau(ten_file="", du_lieu_b64=b64(b"x"))),
        ("bom_start tên file là số", "bom_start", bat_dau(ten_file=5, du_lieu_b64=b64(b"x"))),
        ("bom_start chữ là số", "bom_start", bat_dau(chu=5)),
        ("bom_start model lạ", "bom_start", bat_dau(chu="MCB", model="gpt")),
        ("bom_start model null", "bom_start", bat_dau(chu="MCB", model=None)),
        ("bom_start effort lạ", "bom_start", bat_dau(chu="MCB", effort="tham")),
        ("bom_start ảnh khi tắt Claude", "bom_start", bat_dau(ten_file="bom.png", du_lieu_b64=b64(PNG), dung_claude=False)),
        ("bom_lesson_add loại lạ", "bom_lesson_add", {"kind": "la", "khoa": "x", "gia_tri": 1}),
        ("bom_lesson_add ghi_nho mã không có", "bom_lesson_add", {"kind": "ghi_nho", "khoa": "X", "gia_tri": 999999}),
        ("bom_lesson_add regex lồng lặp", "bom_lesson_add", {"kind": "giai_ma", "khoa": r"^(\w+)+$", "gia_tri": {"a": "$1"}}),
        ("bom_lesson_add regex tràn", "bom_lesson_add", {"kind": "giai_ma", "khoa": "a{99999999999}", "gia_tri": {"a": 1}}),
        ("bom_lesson_add mac_dinh sai kiểu", "bom_lesson_add", {"kind": "mac_dinh", "khoa": "MCCB.a", "gia_tri": "abc"}),
        ("bom_lesson_add khoá rỗng", "bom_lesson_add", {"kind": "dong_nghia", "khoa": " ", "gia_tri": "MCCB"}),
        ("bom_lesson_decide thiếu id", "bom_lesson_decide", {"duyet": True}),
        ("bom_lesson_decide id không có", "bom_lesson_decide", {"id": 9999, "duyet": True}),
        ("bom_lesson_toggle id không có", "bom_lesson_toggle", {"id": 9999, "bat": True}),
        ("bom_lesson_delete id chữ", "bom_lesson_delete", {"id": "abc"}),
        ("bom_lesson_delete id không có", "bom_lesson_delete", {"id": 9999}),
        ("bom_history_delete thiếu id", "bom_history_delete", {}),
        ("bom_learn thiếu dữ liệu", "bom_learn", {"ten_file": "x.xlsx"}),
        ("bom_learn base64 hỏng", "bom_learn", {"ten_file": "x.xlsx", "du_lieu_b64": "@@@"}),
        ("bom_learn base64 rỗng", "bom_learn", {"ten_file": "x.xlsx", "du_lieu_b64": ""}),
        ("bom_learn không phải xlsx", "bom_learn", {"ten_file": "x.xlsx", "du_lieu_b64": b64(b"abc")}),
        ("bom_learn không phải file kết quả", "bom_learn", {"ten_file": "x.xlsx", "du_lieu_b64": b64(xlsx([("Tên", "SL")]))}),
        ("bom_learn lần chạy không có", "bom_learn", {"ten_file": "x.xlsx", "du_lieu_b64": b64(HOC)}),
        ("bom_learn tên file là số, không Lần chạy", "bom_learn",
         {"ten_file": 5, "du_lieu_b64": b64(file_hoc([(1, "TGB1N-63 4P C25")], lan_chay=None))}),
        ("bom_history_delete id chữ", "bom_history_delete", {"id": "x"}),
    ]
    out = []
    for x in ds:
        ten, route, p = (x[0], x[0], x[1]) if len(x) == 2 else x
        out.append({"ten": ten, "route": route, "payload": p})
    for route in ("bom_status", "bom_start", "bom_claude_login", "bom_lessons", "bom_history_delete"):
        out.append({"ten": f"{route} qua Tailscale bị chặn", "route": route, "payload": {}, "headers": TS})
    return out


def ca_ghi():
    """Mỗi ca một cặp server trên bản sao DB mới; so trả lời, trạng thái cuối, bom.db, file Excel."""
    g = []

    def ca(ten, route, payload, truoc=(), cho=None, **k):
        c = {"ten": ten, "route": route, "payload": payload, "ghi": True}
        if truoc:
            c["truoc"] = list(truoc)
        if cho:
            c["cho"] = cho
        c.update(k)
        g.append(c)

    ca("chạy CSV tắt Claude", "bom_start", bat_dau(**CSV_TAT), cho=XONG)
    ca("chạy dán chữ tắt Claude, chấm toàn bộ bị bỏ", "bom_start", bat_dau(chu=CHU, dung_claude=False, cham_toan_bo=True), cho=XONG)
    ca("chạy CSV bật Claude giả (chấm dòng chưa chắc)", "bom_start", bat_dau(**CSV_BAT), cho=XONG)
    ca("chạy xlsx bật Claude giả, chấm toàn bộ", "bom_start",
       bat_dau(ten_file="BOM Công trình Khách Ẩn (v2).xlsx", du_lieu_b64=b64(XLSX_B), cham_toan_bo=True), cho=XONG)
    ca("chạy dán chữ bật Claude giả, model opus effort high", "bom_start", bat_dau(chu=CHU, model="opus", effort="high"), cho=XONG)
    ca("chạy ảnh bật Claude giả (Claude đọc)", "bom_start", bat_dau(ten_file="bom.PNG", du_lieu_b64=b64(PNG)), cho=XONG)
    ca("chạy CSV mã hoá ANSI (lỗi đọc)", "bom_start",
       bat_dau(ten_file="ansi.csv", du_lieu_b64=b64("Tên,SL\nCông tơ 3P,1\n".encode("cp1252", "replace")), dung_claude=False),
       cho=XONG)
    ca("chạy CSV chỉ tiêu đề (không dòng thiết bị)", "bom_start",
       bat_dau(ten_file="a.csv", du_lieu_b64=b64("Tên,SL\n".encode()), dung_claude=False), cho=XONG)
    ca("chạy xlsx hỏng", "bom_start", bat_dau(ten_file="hong.xlsx", du_lieu_b64=b64(b"abc"), dung_claude=False), cho=XONG)
    ca("đang chạy thì từ chối", "bom_start", bat_dau(chu="MCB 4P 32A 10kA"), truoc=[chay({"chu": CHAM_CHAM}, CHAM)], cho=XONG)
    ca("huỷ khi Claude đang chấm", "bom_cancel", {}, truoc=[chay({"chu": CHAM_CHAM}, CHAM)], cho=XONG)
    ca("xoá một lần chạy", "bom_history_delete", {"id": 1}, truoc=[chay(CSV_TAT), chay({"chu": CHU, "dung_claude": False})],
       cho=XONG)
    ca("xoá tất cả lần chạy", "bom_history_delete", {"tat_ca": True},
       truoc=[chay(CSV_TAT), chay({"chu": CHU, "dung_claude": False})], cho=RANH)
    ca("xoá lần đang chạy thì huỷ rồi xoá", "bom_history_delete", {"id": 1}, truoc=[chay({"chu": CHAM_CHAM}, CHAM)], cho=RANH)
    ca("xoá lần cũ khi lần khác vừa xong", "bom_history_delete", {"id": "1"},
       truoc=[chay(CSV_TAT), chay(CSV_BAT)], cho=XONG)
    ca("bom_history sau hai lần chạy", "bom_history", {}, truoc=[chay(CSV_TAT), chay(CSV_BAT)])
    ca("bom_lessons chờ duyệt sau khi Claude đề xuất", "bom_lessons", {"status": "cho_duyet"}, truoc=[chay(CSV_BAT)])
    ca("duyệt bài Claude đề xuất", "bom_lesson_decide", {"id": 49, "duyet": True}, truoc=[chay(CSV_BAT)])
    ca("bỏ bài Claude đề xuất", "bom_lesson_decide", {"id": 49, "duyet": False}, truoc=[chay(CSV_BAT)])
    ca("duyệt lại bài đã quyết", "bom_lesson_decide", {"id": 49, "duyet": True},
       truoc=[chay(CSV_BAT), {"route": "bom_lesson_decide", "payload": {"id": 49, "duyet": False}}])
    ca("tắt bài nạp sẵn", "bom_lesson_toggle", {"id": 1, "bat": False})
    ca("tắt rồi bật lại bài nạp sẵn", "bom_lesson_toggle", {"id": 1, "bat": True},
       truoc=[{"route": "bom_lesson_toggle", "payload": {"id": 1, "bat": False}}])
    ca("thêm bài ghi_nho hợp lệ", "bom_lesson_add", {"kind": "ghi_nho", "khoa": "  MCB 4P 32A  ", "gia_tri": 2})
    ca("thêm bài trùng khoá bài đang dùng", "bom_lesson_add", {"kind": "mac_dinh", "khoa": "Contactor.v", "gia_tri": 380})
    ca("thêm bài đồng nghĩa", "bom_lesson_add", {"kind": "dong_nghia", "khoa": "CB TÉP", "gia_tri": "MCB"})
    ca("thêm bài giai_ma hợp lệ", "bom_lesson_add",
       {"kind": "giai_ma", "khoa": r"^TGB1N-?(\d+)", "gia_tri": {"khung": "$1", "loai": "MCB"}})
    ca("xoá bài nạp sẵn", "bom_lesson_delete", {"id": 1})
    ca("xoá bài đang bị bài khác thay", "bom_lesson_delete", {"id": 1},
       truoc=[{"route": "bom_lesson_add", "payload": {"kind": "mac_dinh", "khoa": "Contactor.v", "gia_tri": 380}}])
    ca("học từ file kết quả đã sửa", "bom_learn", {"ten_file": "da sua.xlsx", "du_lieu_b64": b64(HOC)}, truoc=[chay(CSV_TAT)])
    ca("học hai lần rồi xem bài chờ duyệt", "bom_lessons", {"status": "cho_duyet"},
       truoc=[chay(CSV_TAT), {"route": "bom_learn", "payload": {"ten_file": "a.xlsx", "du_lieu_b64": b64(HOC)}},
              {"route": "bom_learn", "payload": {"ten_file": "a.xlsx", "du_lieu_b64": b64(HOC)}}])
    ca("học khi bài đã bị bỏ", "bom_learn", {"ten_file": "a.xlsx", "du_lieu_b64": b64(HOC)},
       truoc=[chay(CSV_TAT), {"route": "bom_learn", "payload": {"ten_file": "a.xlsx", "du_lieu_b64": b64(HOC)}},
              {"route": "bom_lesson_decide", "payload": {"id": 49, "duyet": False}}])
    ca("chạy sau khi thêm bài ghi_nho", "bom_start", bat_dau(**CSV_TAT),
       truoc=[{"route": "bom_lesson_add", "payload": {"kind": "ghi_nho", "khoa": "Công tơ 3P", "gia_tri": 2}}], cho=XONG)
    return g


def main():
    ds = ca_doc() + ca_ghi()
    ten = [c["ten"] for c in ds]
    assert len(ten) == len(set(ten)), "tên ca trùng"
    RA.write_text("".join(json.dumps(c, ensure_ascii=False) + "\n" for c in ds), encoding="utf-8")
    print(len(ds), "ca →", RA.relative_to(GOC))


if __name__ == "__main__":
    main()
