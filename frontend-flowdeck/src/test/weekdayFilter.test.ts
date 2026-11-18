import { test } from "vitest";
import assert from "node:assert";
import { createRequire } from "node:module";
import {
  dayKindToCron,
  inferDayKind,
  presetDays,
  describeDays,
  sequenceDayKind,
  toggleDay,
} from "../lib/weekdayFilter";

const require = createRequire(import.meta.url);
const cron = require("node-cron");

test("dayKindToCron sinh đúng trường Thứ của cron", () => {
  assert.strictEqual(dayKindToCron("all", ["1"]), "*");
  assert.strictEqual(dayKindToCron("weekdays", []), "1-5");
  assert.strictEqual(dayKindToCron("weekend", []), "0,6");
  assert.strictEqual(dayKindToCron("custom", ["5", "1", "3", "1"]), "1,3,5");
  assert.strictEqual(dayKindToCron("custom", ["6", "0"]), "0,6");
  assert.strictEqual(dayKindToCron("custom", []), "");
  assert.strictEqual(dayKindToCron("lạ", []), "*");
});

test("inferDayKind suy lựa chọn từ trường Thứ của lịch cũ", () => {
  assert.deepStrictEqual(inferDayKind("*"), { kind: "all", days: [] });
  assert.deepStrictEqual(inferDayKind(undefined), { kind: "all", days: [] });
  assert.deepStrictEqual(inferDayKind("1-5"), { kind: "weekdays", days: [] });
  assert.deepStrictEqual(inferDayKind("0,6"), { kind: "weekend", days: [] });
  assert.deepStrictEqual(inferDayKind("6,0"), { kind: "weekend", days: [] });
  assert.deepStrictEqual(inferDayKind("3"), { kind: "custom", days: ["3"] });
  assert.deepStrictEqual(inferDayKind("1,3,5"), { kind: "custom", days: ["1", "3", "5"] });
});

test("inferDayKind hiểu cú pháp cron tự do của bản cũ (7 = CN, khoảng, bước, tên thứ)", () => {
  assert.deepStrictEqual(inferDayKind("7"), { kind: "custom", days: ["0"] });
  assert.deepStrictEqual(inferDayKind("0,7"), { kind: "custom", days: ["0"] });
  assert.deepStrictEqual(inferDayKind("1-6"), { kind: "custom", days: ["1", "2", "3", "4", "5", "6"] });
  assert.deepStrictEqual(inferDayKind("5-7"), { kind: "custom", days: ["0", "5", "6"] });
  assert.deepStrictEqual(inferDayKind("1,2-4"), { kind: "custom", days: ["1", "2", "3", "4"] });
  assert.deepStrictEqual(inferDayKind("*/2"), { kind: "custom", days: ["0", "2", "4", "6"] });
  assert.deepStrictEqual(inferDayKind("1-5/2"), { kind: "custom", days: ["1", "3", "5"] });
  assert.deepStrictEqual(inferDayKind("MON-FRI"), { kind: "custom", days: ["1", "2", "3", "4", "5"] });
  assert.deepStrictEqual(inferDayKind("mon,sunday"), { kind: "custom", days: ["0", "1"] });
});

test("inferDayKind không bao giờ nới biểu thức lạ thành Mọi ngày", () => {
  // "Chọn ngày" trống -> form chặn Lưu, người dùng phải chọn lại.
  for (const expr of ["abc", "8", "5-1", "1/2", "1-", ",", "*/0"]) {
    assert.deepStrictEqual(inferDayKind(expr), { kind: "custom", days: [] }, expr);
  }
});

test("lịch cũ đi qua infer -> build vẫn giữ nguyên trường Thứ", () => {
  for (const expr of ["*", "1-5", "0,6", "3", "1,3,5"]) {
    const { kind, days } = inferDayKind(expr);
    assert.strictEqual(dayKindToCron(kind, days), expr);
  }
});

test("presetDays trả về ngày để điền sẵn khi chuyển sang Chọn ngày", () => {
  assert.deepStrictEqual(presetDays("all"), ["1", "2", "3", "4", "5", "6", "0"]);
  assert.deepStrictEqual(presetDays("weekdays"), ["1", "2", "3", "4", "5"]);
  assert.deepStrictEqual(presetDays("weekend"), ["6", "0"]);
  assert.deepStrictEqual(presetDays("custom"), []);
});

test("describeDays tạo nhãn mô tả", () => {
  assert.strictEqual(describeDays("all", []), "hằng ngày");
  assert.strictEqual(describeDays("weekdays", []), "ngày thường (T2–T6)");
  assert.strictEqual(describeDays("weekend", []), "cuối tuần (T7, CN)");
  assert.strictEqual(describeDays("custom", ["0", "3", "1"]), "T2, T4, CN hằng tuần");
  assert.strictEqual(describeDays("custom", []), "chưa chọn ngày");
});

test("sequenceDayKind map cadence của Chuỗi lặp sang lựa chọn ngày", () => {
  assert.strictEqual(sequenceDayKind("daily"), "all");
  assert.strictEqual(sequenceDayKind("every-days"), "all");
  assert.strictEqual(sequenceDayKind(undefined), "all");
  assert.strictEqual(sequenceDayKind("weekdays"), "weekdays");
  assert.strictEqual(sequenceDayKind("weekend"), "weekend");
  assert.strictEqual(sequenceDayKind("custom-days"), "custom");
});

test("toggleDay thêm / bớt một ngày", () => {
  assert.deepStrictEqual(toggleDay(["1"], "3"), ["1", "3"]);
  assert.deepStrictEqual(toggleDay(["1", "3"], "1"), ["3"]);
});

test("node-cron chấp nhận mọi trường Thứ sinh ra", () => {
  const exprs = ["*", dayKindToCron("weekdays", []), dayKindToCron("weekend", []), dayKindToCron("custom", ["0", "1", "6"])];
  for (const w of exprs) {
    assert.ok(cron.validate(`0 8 * * ${w}`), w);
  }
});
