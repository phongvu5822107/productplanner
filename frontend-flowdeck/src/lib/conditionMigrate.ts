// Chuyển biểu thức chuỗi của node If/Else đời cũ sang rule có cấu trúc.
// Trả null nếu không đọc được — Inspector sẽ hiện cảnh báo thay vì đoán bừa.

const OP_FROM_SYMBOL: Record<string,string> = {
  "==": "equals",
  "!=": "not_equals",
  ">=": "gte",
  "<=": "lte",
  ">": "gt",
  "<": "lt",
};

function unquote(s: unknown) {
  const str = String(s);
  const m = str.match(/^"([\s\S]*)"$/) || str.match(/^'([\s\S]*)'$/);
  return m ? m[1]! : str;
}

export function migrateExpression(expr: unknown) {
  const s = String(expr ?? "").trim();
  if (!s) return null;
  // Biểu thức ghép nhiều điều kiện thì không map được sang một rule.
  if (s.includes("&&") || s.includes("||")) return null;

  const inc = s.match(/^([\s\S]+?)\.includes\(([\s\S]+)\)$/);
  if (inc) {
    return {
      left: inc[1]!.trim(),
      op: "contains",
      right: unquote(inc[2]!.trim()),
      caseSensitive: false,
    };
  }

  // Toán tử dài xét trước để ">=" không bị nuốt thành ">".
  for (const sym of ["==", "!=", ">=", "<=", ">", "<"]) {
    const idx = s.indexOf(sym);
    if (idx > 0) {
      const left = s.slice(0, idx).trim();
      const right = unquote(s.slice(idx + sym.length).trim());
      if (!left || right === "") return null;
      return { left, op: OP_FROM_SYMBOL[sym]!, right, caseSensitive: false };
    }
  }
  return null;
}
