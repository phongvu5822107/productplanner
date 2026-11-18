// Lọc ngày trong tuần cho Quản lý lịch: chuyển lựa chọn (Mọi ngày / Ngày thường /
// Cuối tuần / Chọn ngày) <-> trường "Thứ" của cron. node-cron hiểu sẵn "1-5", "0,6",
// "1,3,5" nên backend không cần biết tới các lựa chọn này.

export const WEEKDAYS = [
  { value: "1", label: "T2" },
  { value: "2", label: "T3" },
  { value: "3", label: "T4" },
  { value: "4", label: "T5" },
  { value: "5", label: "T6" },
  { value: "6", label: "T7" },
  { value: "0", label: "CN" },
];

export const DAY_KINDS = [
  { id: "all", label: "Mọi ngày" },
  { id: "weekdays", label: "Ngày thường (T2–T6)" },
  { id: "weekend", label: "Cuối tuần (T7, CN)" },
  { id: "custom", label: "Chọn ngày" },
];

// "" = Chọn ngày nhưng chưa tick ngày nào -> form coi là không hợp lệ.
export function dayKindToCron(kind: string, days?: readonly (string|number)[]) {
  if (kind === "weekdays") return "1-5";
  if (kind === "weekend") return "0,6";
  if (kind === "custom") {
    const unique = Array.from(new Set((days || []).map(String)));
    return unique.sort((a, b) => Number(a) - Number(b)).join(",");
  }
  return "*";
}

// Lịch tạo trước khi có lựa chọn ngày chỉ lưu chuỗi cron: suy ngược lại.
// Biểu thức không hiểu được -> "Chọn ngày" trống để form chặn Lưu, KHÔNG nới thành
// Mọi ngày (lưu lại sẽ âm thầm chạy cả tuần).
export function inferDayKind(weekdayExpr: unknown) {
  const text = String(weekdayExpr ?? "").trim();
  if (text === "" || text === "*") return { kind: "all", days: [] };
  if (text === "1-5") return { kind: "weekdays", days: [] };
  if (text === "0,6" || text === "6,0") return { kind: "weekend", days: [] };
  return { kind: "custom", days: parseWeekdayExpr(text) || [] };
}

const DAY_NAMES: Record<string,number> = {
  sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6,
  sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6,
};

// 0-7 (7 = CN như node-cron) hoặc tên thứ tiếng Anh; null nếu không hợp lệ.
function rawDay(token: unknown) {
  const t = String(token).toLowerCase();
  if (/^[0-7]$/.test(t)) return Number(t);
  return t in DAY_NAMES ? DAY_NAMES[t]! : null;
}

// Trường "Thứ" của cron tự do (bản đầu cho gõ tay): danh sách "n", "a-b", "*", kèm
// "/bước" sau "*" hoặc khoảng. Trả về các ngày "0".."6" khớp, hoặc null nếu không hiểu.
function parseWeekdayExpr(text: string) {
  const days = new Set<string>();
  for (const part of text.split(",")) {
    const m = /^(\*|[a-z0-9]+(?:-[a-z0-9]+)?)(?:\/(\d+))?$/i.exec(part.trim());
    if (!m) return null;
    const isRange = m[1] === "*" || m[1]!.includes("-");
    if (m[2] !== undefined && !isRange) return null;
    const step = m[2] === undefined ? 1 : Number(m[2]);
    if (step < 1) return null;
    const [a, b = a] = m[1] === "*" ? ["0", "6"] : m[1]!.split("-");
    const from = rawDay(a);
    const to = rawDay(b);
    if (from === null || to === null || from > to) return null;
    for (let d = from; d <= to; d += step) days.add(String(d % 7));
  }
  return Array.from(days).sort((x, y) => Number(x) - Number(y));
}

export function presetDays(kind: string) {
  if (kind === "all") return WEEKDAYS.map((d) => d.value);
  if (kind === "weekdays") return ["1", "2", "3", "4", "5"];
  if (kind === "weekend") return ["6", "0"];
  return [];
}

export function describeDays(kind: string, days?: readonly (string|number)[]) {
  if (kind === "weekdays") return "ngày thường (T2–T6)";
  if (kind === "weekend") return "cuối tuần (T7, CN)";
  if (kind === "custom") {
    const picked = new Set((days || []).map(String));
    const labels = WEEKDAYS.filter((d) => picked.has(d.value)).map((d) => d.label);
    return labels.length ? `${labels.join(", ")} hằng tuần` : "chưa chọn ngày";
  }
  return "hằng ngày";
}

// "Lặp theo" của Chuỗi lặp gộp lựa chọn ngày với "Mỗi X ngày" trong cùng dropdown.
export function sequenceDayKind(cadence: unknown) {
  if (cadence === "weekdays") return "weekdays";
  if (cadence === "weekend") return "weekend";
  if (cadence === "custom-days") return "custom";
  return "all";
}

export function toggleDay(days: string[], value: string) {
  const cur = new Set(days || []);
  if (cur.has(value)) cur.delete(value);
  else cur.add(value);
  return Array.from(cur).sort();
}
