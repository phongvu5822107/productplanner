// Dùng chung cho các script đối chiếu AutoZalo.
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const JSONbig = require("json-bigint")({ useNativeBigInt: true });
const MAX = 9007199254740991n;

/** Chuẩn hoá theo quy ước số AutoZalo: parse chính xác, số nguyên |n| ≤ 2^53−1 giữ số, lớn hơn thành chuỗi. */
export function chuanHoa(json) {
  const doi = (v) => {
    if (typeof v === "bigint") return v > MAX || v < -MAX ? v.toString() : Number(v);
    if (Array.isArray(v)) return v.map(doi);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, doi(x)]));
    return v;
  };
  return doi(JSONbig.parse(json));
}

/** Import một file trong dist của zca-js (biến ZCA_DIST). */
export async function zca(tep) {
  const dist = process.env.ZCA_DIST;
  if (!dist) throw new Error("thiếu ZCA_DIST (chạy dung_zca.sh trước)");
  return import(pathToFileURL(path.join(dist, tep)).href);
}

/** Đường dẫn thư mục fixture AutoZalo trong repo. */
export const FIXTURE = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../../tests/fixtures/autozalo");
