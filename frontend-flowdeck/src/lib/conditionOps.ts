// Bảng phép so sánh của node If/Else, dùng cho UI (Inspector + preview node).
// ⚠ OP_LABELS phải khớp bản trong electron/condition.cjs — main process là CJS
// nên không import được file này; tests/conditionMigrate.test.mjs canh chừng
// hai bảng không lệch nhau.

export const OP_LABELS: Record<string,string> = {
  contains: "có chứa",
  not_contains: "không chứa",
  equals: "bằng đúng",
  not_equals: "khác",
  starts_with: "bắt đầu bằng",
  ends_with: "kết thúc bằng",
  regex: "khớp regex",
  is_empty: "rỗng",
  is_not_empty: "không rỗng",
  gt: "lớn hơn",
  gte: "lớn hơn hoặc bằng",
  lt: "nhỏ hơn",
  lte: "nhỏ hơn hoặc bằng",
};

export const OP_GROUPS = [
  {
    label: "Chữ",
    ops: ["contains", "not_contains", "equals", "not_equals", "starts_with", "ends_with", "regex"],
  },
  { label: "Rỗng", ops: ["is_empty", "is_not_empty"] },
  { label: "Số", ops: ["gt", "gte", "lt", "lte"] },
];

// Op không cần vế B.
export const OPS_HIDE_B = new Set(["is_empty", "is_not_empty"]);

// Op mà hoa/thường không có ý nghĩa.
export const OPS_HIDE_CASE = new Set(["is_empty", "is_not_empty", "gt", "gte", "lt", "lte"]);
