import { test } from "vitest";
import assert from "node:assert";
import engine from "./fixtures/condition-labels.json";
import { migrateExpression } from "../lib/conditionMigrate";
import { OP_LABELS, OP_GROUPS, OPS_HIDE_B, OPS_HIDE_CASE } from "../lib/conditionOps";




test("bảng nhãn op của UI và của engine phải khớp nhau", () => {
  assert.deepStrictEqual(OP_LABELS, engine.OP_LABELS);
});

test("OP_GROUPS phủ hết mọi op, không trùng", () => {
  const flat = OP_GROUPS.flatMap((g) => g.ops);
  assert.strictEqual(new Set(flat).size, flat.length, "op bị lặp giữa các nhóm");
  assert.deepStrictEqual(new Set(flat), new Set(Object.keys(OP_LABELS)));
});

test("OPS_HIDE_B / OPS_HIDE_CASE", () => {
  assert.ok(OPS_HIDE_B.has("is_empty") && OPS_HIDE_B.has("is_not_empty"));
  assert.ok(!OPS_HIDE_B.has("contains"));
  assert.ok(OPS_HIDE_CASE.has("gt") && OPS_HIDE_CASE.has("is_empty"));
  assert.ok(!OPS_HIDE_CASE.has("contains"));
});

test("migrateExpression: dạng includes", () => {
  assert.deepStrictEqual(migrateExpression('{{prev}}.includes("done")'), {
    left: "{{prev}}", op: "contains", right: "done", caseSensitive: false,
  });
});

test("migrateExpression: dạng A op B", () => {
  assert.deepStrictEqual(migrateExpression('{{prev}} == "OK"'), {
    left: "{{prev}}", op: "equals", right: "OK", caseSensitive: false,
  });
  assert.deepStrictEqual(migrateExpression('{{Sync database}} != "LOI"'), {
    left: "{{Sync database}}", op: "not_equals", right: "LOI", caseSensitive: false,
  });
  assert.strictEqual(migrateExpression("{{prev}} >= 10")!.op, "gte");
  assert.strictEqual(migrateExpression("{{prev}} <= 10")!.op, "lte");
  assert.strictEqual(migrateExpression("{{prev}} > 10")!.op, "gt");
  assert.strictEqual(migrateExpression("{{prev}} < 10")!.op, "lt");
  assert.strictEqual(migrateExpression("{{prev}} > 10")!.right, "10");
});

test("migrateExpression: không đọc được -> null", () => {
  assert.strictEqual(migrateExpression("1 == 1 && 2 > 1"), null);
  assert.strictEqual(migrateExpression("linh tinh"), null);
  assert.strictEqual(migrateExpression(""), null);
  assert.strictEqual(migrateExpression(null), null);
});
