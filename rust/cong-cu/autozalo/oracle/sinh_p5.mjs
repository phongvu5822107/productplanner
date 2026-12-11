// Sinh rust/tests/fixtures/autozalo/p5/*.json (plan AutoZalo P5): chạy `Listener` thật của zca-js @7d514b9 với `ws` giả
// `{readyState: 1, send}` và ghi lại byte zca-js đưa cho `send`. Mỗi lần chạy nhận tên phần: `khung_gui` (Task 2);
// các task sau thêm `proto`, `phien`, `tron`.
// Chạy: ./dung_zca.sh /tmp/zca && npm ci && ZCA_DIST=/tmp/zca/dist node sinh_p5.mjs khung_gui
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { zca, FIXTURE } from "./chung.mjs";

const requireZca = createRequire(path.join(process.env.ZCA_DIST, "..", "package.json"));
const { CookieJar } = requireZca("tough-cookie");
const { Listener } = await zca("apis/listen.js");
const { createContext } = await zca("context.js");

const DICH = path.join(FIXTURE, "p5");
fs.mkdirSync(DICH, { recursive: true });

/** Listener thật với `ws` giả; `gui(cmd...)` trả khung zca-js đã gửi. */
function taoNghe() {
  const ctx = createContext(30, 701);
  Object.assign(ctx, {
    uid: "8000000000000000001", imei: "imei-gia", secretKey: "khoa-gia", userAgent: "UA", cookie: new CookieJar(),
    settings: { features: { socket: { retries: {}, ping_interval: 1e9, close_and_retry_codes: [], rotate_error_codes: [] } } },
  });
  Object.assign(ctx.options, { logging: false });
  const nghe = new Listener(ctx, ["ws://127.0.0.1:1/"]);
  const daGui = [];
  nghe.ws = { readyState: 1, send(d) { daGui.push(Buffer.from(d.buffer, d.byteOffset, d.byteLength)); } };
  return { nghe, daGui };
}

const sao = (x) => JSON.parse(JSON.stringify(x));

function khungGui() {
  const { nghe, daGui } = taoNghe();
  const ca = [];
  const ghi = (ten, cmd, sub, kieu, data, gui) => {
    const truoc = daGui.length;
    gui();
    const khung = daGui[truoc];
    const json = JSON.parse(khung.subarray(4).toString("utf8"));
    const id = kieu === "SendWs" ? json.req_id : json.reqId;
    if (!/^req_\d+$/.test(id)) throw new Error("không lấy được id: " + id);
    if (khung[0] !== 1 || khung.readUInt16LE(1) !== cmd || khung[3] !== sub) throw new Error("đầu khung sai: " + ten);
    ca.push({ ten, cmd, sub, kieu, data, id, khung_b64: khung.toString("base64") });
  };
  for (const cmd of [510, 511, 610, 611]) {
    for (const lastId of [null, "7161991069879535951"]) {
      const data = { first: true, lastId, preIds: [] };
      ghi(`${cmd}_${lastId === null ? "khong_moc" : "co_moc"}`, cmd, 1, "SendWs", sao(data),
        () => nghe.sendWs({ version: 1, cmd, subCmd: 1, data: sao(data) }));
    }
  }
  const yeuCau = (ten, cmd, data) => ghi(ten, cmd, 0, "SendRequest", sao(data), () => nghe.sendRequest(cmd, 0, sao(data)).catch(() => {}));
  yeuCau("590_dong_bo", 590, {
    syncId: "AbCdEfGh0123456789AbCdEfGh012345", syncType: 0, ek: "a2V5LXRhbS1naWE=", ik: "aWstZ2lh", toDevice: 0, tempKey: "",
    deviceName: "Chrome - Máy tính của Tôi ✓", req: { type: 1, priority: 1, queries: [{ type: 1, version: "0" }], batchSize: 2000 },
    ver: 1, ussidx: "12345678901234567",
  });
  yeuCau("591_ket_thuc", 591, { syncId: "AbCdEfGh0123456789AbCdEfGh012345", toDevice: 0, reason: 1 });
  yeuCau("592_idle", 592, { syncId: "AbCdEfGh0123456789AbCdEfGh012345", toDevice: 0 });
  for (const t of nghe.pendingRequests.values()) clearTimeout(t.timer);
  fs.writeFileSync(path.join(DICH, "khung_gui.json"), JSON.stringify(ca, null, 2) + "\n");
  console.log(`khung_gui.json: ${ca.length} ca`);
}

const PHAN = { khung_gui: khungGui };
const ten = process.argv[2];
if (!PHAN[ten]) {
  console.error(`dùng: node sinh_p5.mjs <${Object.keys(PHAN).join("|")}>`);
  process.exit(1);
}
PHAN[ten]();
