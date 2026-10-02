"""Khuôn JSON (JSON Schema) Claude phải trả về — đưa vào `claude -p --json-schema`."""

_CHU = {"type": "string"}
_SO_NGUYEN = {"type": "integer"}

KHUON_DOC = {
    "type": "object",
    "properties": {
        "dong": {"type": "array", "items": {
            "type": "object",
            "properties": {"ten": _CHU, "ma": _CHU, "hang": _CHU, "dvt": _CHU,
                           "sl": {"type": ["number", "null"]}},
            "required": ["ten", "ma", "hang", "dvt", "sl"]}},
        "canh_bao": {"type": "array", "items": {
            "type": "object", "properties": {"stt": _SO_NGUYEN, "noi_dung": _CHU},
            "required": ["stt", "noi_dung"]}},
    },
    "required": ["dong", "canh_bao"],
}

KHUON_CHAM = {
    "type": "object",
    "properties": {
        "dong": {"type": "array", "items": {
            "type": "object",
            "properties": {"stt": _SO_NGUYEN, "ket_luan": {"enum": ["giu", "doi", "khong_co"]},
                           "sku_id": {"type": ["integer", "null"]}, "ly_do": _CHU},
            "required": ["stt", "ket_luan", "ly_do"]}},
        "them": {"type": "array", "items": {
            "type": "object",
            "properties": {"sau_stt": _SO_NGUYEN, "sku_id": _SO_NGUYEN, "sl": {"type": "number"}, "ly_do": _CHU},
            "required": ["sau_stt", "sku_id", "sl", "ly_do"]}},
        "bai_hoc": {"type": "array", "items": {
            "type": "object",
            "properties": {"loai": {"enum": ["ghi_nho", "dong_nghia", "mac_dinh", "giai_ma"]},
                           "khoa": _CHU, "gia_tri": {}, "ly_do": _CHU,
                           "bang_chung": {"type": "array", "items": _SO_NGUYEN}},
            "required": ["loai", "khoa", "gia_tri", "ly_do", "bang_chung"]}},
        "nhan_xet": _CHU,
    },
    "required": ["dong", "them", "bai_hoc", "nhan_xet"],
}
