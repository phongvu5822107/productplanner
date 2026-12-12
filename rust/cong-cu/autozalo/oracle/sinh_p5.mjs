// Sinh rust/tests/fixtures/autozalo/p5/*.json (plan AutoZalo P5): chạy `Listener` thật của zca-js @7d514b9 với `ws` giả
// `{readyState: 1, send}` và ghi lại byte zca-js đưa cho `send`. Mỗi lần chạy nhận tên phần: `khung_gui` (Task 2);
// `proto` (Task 10), `phien` (Task 12), `tron` (Task 13).
// Chạy: ./dung_zca.sh /tmp/zca && npm ci && ZCA_DIST=/tmp/zca/dist node sinh_p5.mjs khung_gui
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { zca, FIXTURE } from "./chung.mjs";

const requireZca = createRequire(path.join(process.env.ZCA_DIST, "..", "package.json"));
const { CookieJar } = requireZca("tough-cookie");
const { Listener } = await zca("apis/listen.js");
const { createContext } = await zca("context.js");
const zcaProto = await zca("sync/proto.js");
const zlib = (await import("node:zlib")).default;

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

// ---- proto: khúc đồng bộ protobuf + zstd (Task 10) ----
const MA = {
  v: (n) => { n = BigInt.asUintN(64, BigInt(n)); const o = []; do { let b = Number(n & 0x7fn); n >>= 7n; if (n) b |= 0x80; o.push(b); } while (n); return Buffer.from(o); },
  tag: (f, w) => MA.v((f << 3) | w),
  vi: (f, n) => Buffer.concat([MA.tag(f, 0), MA.v(n)]),
  by: (f, b) => Buffer.concat([MA.tag(f, 2), MA.v(b.length), b]),
  st: (f, s) => MA.by(f, Buffer.from(s, "utf8")),
  sub: (f, ...p) => MA.by(f, Buffer.concat(p)),
};
const cat = (...p) => Buffer.concat(p);
const LB = cat(MA.vi(21, 7), MA.tag(22, 1), Buffer.alloc(8, 9), MA.tag(23, 5), Buffer.alloc(4, 3), MA.st(24, "bỏ qua"));
const LA = cat(MA.vi(15, 7), MA.tag(14, 1), Buffer.alloc(8, 9), MA.tag(13, 5), Buffer.alloc(4, 3), MA.st(12, "bỏ qua"));

function protoCases() {
  const ct = zcaProto;
  const hoiThoai = [], tin = [], hong = [], zstd = [];
  const ht = (ten, b) => hoiThoai.push({ ten, b64: b.toString("base64"), mong: sao(ct.decodeConversationChunk(new Uint8Array(b))) });
  const t = (ten, b) => tin.push({ ten, b64: b.toString("base64"), mong: sao(ct.decodeMessageChunk(new Uint8Array(b))) });
  const conv = (id, ...r) => MA.sub(2, MA.st(1, id), ...r);
  ht("rong", Buffer.alloc(0));
  ht("mac_dinh", conv(""));
  ht("day_du", cat(MA.vi(1, 2),
    conv("Cuộc trò chuyện 💬 số 1", MA.vi(2, 2), MA.vi(3, 1), MA.vi(4, 1760000000123), MA.vi(5, "9223372036854775807"), MA.vi(6, "18446744073709551615")), LA,
    conv("c2", MA.vi(2, 1), MA.vi(3, 0), MA.vi(4, 5), MA.vi(5, "7161991069879535951")), LA));
  ht("id_lon_va_trung_so", cat(MA.vi(1, 3), conv("x", MA.vi(5, 9007199254740993n), MA.vi(5, 9007199254740995n), MA.vi(6, 2n ** 64n - 1n), MA.vi(2, 1), MA.vi(2, 2))));
  ht("ghi_de_va_sai_wire", cat(MA.vi(1, 1), MA.vi(1, 5), conv("a", MA.vi(2, 1), MA.vi(2, 2)), MA.sub(2, MA.vi(3, 1), MA.vi(3, 0), MA.st(9, "x"))));
  ht("bom_va_utf8_hong", MA.sub(2, MA.by(1, Buffer.from([0xef, 0xbb, 0xbf, 0x41, 0xff, 0xc3, 0x28]))));
  ht("tag_trong_lan_truong_cut", cat(MA.tag(14, 1), Buffer.alloc(3, 1)));

  const meta = MA.sub(8,
    MA.sub(1, MA.st(1, "photo"), MA.st(2, "{\"w\":1}"), MA.st(3, "act"), MA.st(4, "{}"), MA.st(5, "Ảnh"), MA.st(6, "https://x/y"), MA.st(7, "https://x/t"),
      MA.st(8, "mô tả 😀"), MA.vi(9, 3), MA.vi(10, -2), MA.vi(11, 4), MA.st(12, "r"), MA.st(13, "zd"), MA.st(14, "zm"), LB),
    MA.sub(1, MA.st(1, "file")),
    MA.sub(1),
    MA.sub(2, MA.st(1, "-1"), MA.vi(2, 0), MA.vi(3, 5), MA.vi(4, 1)),
    MA.sub(2, MA.st(1, "8000000000000000001"), MA.vi(2, 6), MA.vi(3, 3), MA.vi(4, 0)),
    MA.sub(2),
    MA.sub(3, MA.vi(1, -1), MA.st(2, "ref")),
    MA.sub(4, MA.st(1, "att"), MA.st(2, "own"), MA.vi(3, 1760000000000), MA.st(4, "từ"), MA.vi(5, "9007199254740993"), MA.vi(6, "7161991069879535951"), MA.st(7, "trích dẫn"), MA.vi(8, -3), MA.vi(9, 60), MA.st(10, "một phần")),
    MA.sub(5, MA.vi(1, 18), MA.vi(2, -16777216), MA.vi(3, 1), MA.vi(4, 2), MA.st(5, "ext")),
    MA.vi(6, 86400));
  const tinDayDu = cat(MA.st(1, "noised-sender"), MA.vi(2, "7161991069879535951"), MA.vi(3, 4), MA.vi(4, -7), MA.vi(5, 1760000000999),
    MA.vi(6, -9007199254740993n), MA.st(7, "Xin chào 🌏 \u00e9\u0301"), meta, LA);
  t("rong", Buffer.alloc(0));
  t("mac_dinh", MA.sub(2, MA.st(1, "group/1")));
  t("khong_meta", cat(MA.vi(1, 2), MA.sub(2, MA.st(1, "oneone/9"), MA.sub(2, MA.st(1, "s"), MA.vi(6, 5), MA.vi(2, 2n ** 64n - 1n), MA.vi(4, 2n ** 31n), MA.vi(4, 2n ** 32n + 5n)), MA.sub(2, MA.st(7, "c")))));
  t("day_du", cat(MA.vi(1, 2), MA.sub(2, MA.st(1, "group/8000000000000000001"), MA.sub(2, tinDayDu), MA.sub(2, MA.st(1, "b"), MA.vi(6, 0), MA.vi(6, 2n ** 63n))), LA,
    MA.sub(2, MA.st(1, "oneone/5"), MA.sub(2, MA.st(1, "c"), MA.sub(8, MA.vi(6, 0)))), LA));
  t("meta_ghi_de", cat(MA.sub(2, MA.st(1, "p"), MA.sub(2, MA.sub(8, MA.sub(5, MA.vi(1, 1)), MA.sub(5, MA.vi(2, 2)), MA.vi(9, 1), MA.sub(3, MA.st(2, "d")), MA.sub(3, MA.vi(1, 2)))))));

  const h = (ten, b) => {
    let loi = null;
    try { ct.decodeMessageChunk(new Uint8Array(b)); } catch (e) { loi = String(e.message); }
    if (loi === null) throw new Error("ca hỏng lại giải được: " + ten);
    hong.push({ ten, b64: b.toString("base64"), loi });
  };
  h("varint_cut", Buffer.from([0x08, 0x80]));
  h("tag_cut", Buffer.from([0x80]));
  h("varint_qua_dai", Buffer.from([0x08, ...Array(11).fill(0xff), 0x01]));
  h("truong_cut", Buffer.from([0x12, 0x05, 0x01, 0x02]));
  h("wire_type_3", Buffer.from([0x4b]));
  h("wire_type_4", Buffer.from([0x4c]));
  h("wire_type_6_truong_la", Buffer.from([0xfe, 0x01]));
  h("long_cut", cat(MA.tag(2, 2), MA.v(10), MA.st(1, "ab")));
  h("long_sai_ben_trong", cat(MA.sub(2, MA.st(1, "g"), MA.by(2, Buffer.from([0x0b])))));
  h("do_dai_khong_lo", cat(MA.tag(2, 2), MA.v(2n ** 40n)));
  h("long_varint_cut", cat(MA.sub(2, MA.sub(2, Buffer.from([0x30, 0x80])))));

  const nho = Buffer.from("Xin chào Zalo 👋");
  const lon = Buffer.from("Cuộc trò chuyện tiếng Việt có dấu 😀 ".repeat(5000));
  const ngau = Buffer.from(Array.from({ length: 70000 }, (_, i) => (i * 2654435761 >>> 24) & 255));
  for (const [ten, ro] of [["rong", Buffer.alloc(0)], ["nho", nho], ["lap_lai", lon], ["ngau_nhien", ngau], ["mot_byte", Buffer.from([0])]]) {
    zstd.push({ ten, nen_b64: zlib.zstdCompressSync(ro).toString("base64"), ro_b64: ro.toString("base64") });
  }
  zstd.push({ ten: "hai_khung", nen_b64: Buffer.concat([zlib.zstdCompressSync(nho), zlib.zstdCompressSync(Buffer.from("tiếp"))]).toString("base64"), ro_b64: Buffer.concat([nho, Buffer.from("tiếp")]).toString("base64") });
  const out = { hoi_thoai: hoiThoai, tin, zstd, hong };
  fs.writeFileSync(path.join(DICH, "proto.json"), JSON.stringify(out, null, 2) + "\n");
  console.log(`proto.json: ${hoiThoai.length} hoi_thoai, ${tin.length} tin, ${zstd.length} zstd, ${hong.length} hong`);
}

// ---- phien: một phiên đồng bộ 590/591/592 (Task 12) ----
// `runSyncSession` thật của zca-js với listener giả (ghi lệnh gửi, phát `sync_event` theo kịch bản sau khi trả lời 590),
// zproto giả xác định (khoá = byte tăng dần; giải = trả nguyên khúc) và `fetch` giả trả tệp lô. `syncId` trong sự kiện và
// lệnh gửi ghi là `<sync>`.
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
/** Tệp lô: mỗi khúc `[u32 LE độ dài][zstd(bản rõ)]` (zproto giả trả nguyên khúc, phần còn lại là zstd). */
const tepLo = (ro) => Buffer.concat(ro.flatMap((r) => { const nen = zlib.zstdCompressSync(Buffer.from(r, "utf8")); return [u32(nen.length), nen]; }));
const SYNC = "<sync>";
const sk = (act, data) => ({ act, data: { syncId: SYNC, ...data } });
const lo = (idx, batchType, isLast, url, extra = {}) =>
  sk("upload_batch", { idx, isLast, err: 0, msgUrl: url, batchType, scopes: [{ partition: `p${idx}` }], ...extra });
const CAU_HINH_PHIEN = {
  type: "conversation", priority: 0, queries: [{ partition: "", from: 1760000000000, to: 9007199254740991, limit: 2147483647 }],
  index: 0, deviceName: "Chrome - Windows", confirmTimeout: 5000, batchTimeout: 5000,
};
const U = (n) => `https://f21-org.zdn.test/sync/lo-${n}.bin?tk=x`;
const KICH_BAN_PHIEN = [
  {
    ten: "xac_nhan_2_lo",
    su_kien: [
      { act: "transfer_status", data: { syncId: "phien-khac", status: 6 } },
      sk("transfer_status", { status: 3 }),
      sk("sync_start", { total: 2 }),
      sk("transfer_status", { status: "4" }),
      sk("upload_batch", { idx: "0", isLast: true, err: 0, msgUrl: U(9), batchType: 1 }),
      lo(0, 2, false, U(0)),
      lo(1, 1, true, U(1)),
    ],
    tep: { [U(0)]: ["khúc metadata"], [U(1)]: ["hội thoại 1", "hội thoại 2 😀"] },
  },
  {
    ten: "idle_roi_online",
    cau_hinh: { type: "message", priority: 2, index: 3, deviceName: "Máy tính của Tôi ✓",
      queries: [{ partition: "oneone/9", from: 1760000000000, to: 1760000999000, limit: 2147483647 }] },
    su_kien: [
      sk("transfer_status", { status: 2 }),
      sk("transfer_status", { status: 2 }),
      sk("transfer_status", { status: 1 }),
      lo(2, 1, true, U(2)),
      lo(0, 2, false, U(0)),
      lo(1, 1, false, U(1)),
    ],
    tep: { [U(0)]: ["meta"], [U(1)]: ["tin 1"], [U(2)]: ["tin 2", "tin 3"] },
  },
  {
    ten: "tu_choi",
    su_kien: [sk("transfer_status", { status: 3 }), sk("transfer_status", { status: 6 })],
    tep: {},
  },
  {
    ten: "lo_loi",
    su_kien: [
      sk("transfer_status", { status: 5 }),
      lo(0, 2, false, U(0)),
      sk("transfer_error", { idx: 1, isLast: false, errorCode: 5, scopes: [{ partition: "oneone/1" }, { partition: "group/2" }] }),
      lo(2, 1, false, U(2), { err: 3, scopes: [{ partition: "oneone/3" }] }),
      lo(3, 1, true, U(3)),
    ],
    tep: { [U(0)]: ["meta"], [U(2)]: ["không tải"], [U(3)]: ["tin cuối"] },
  },
];

/** Thay `<sync>` (chuỗi đúng bằng) trong `v` bằng `moi`; `nguoc` thì thay `moi` bằng `<sync>`. */
const thaySync = (v, tu, sang) => JSON.parse(JSON.stringify(v), (k, x) => (k === "syncId" && x === tu ? sang : x));

async function phienCases() {
  const { runSyncSession } = await zca("sync/session.js");
  const ca = [];
  for (const kb of KICH_BAN_PHIEN) {
    let dem = 0;
    const khoa = () => Uint8Array.from({ length: 32 }, () => dem++ & 255);
    const zproto = {
      generateKeyPair: () => ({ publicKey: khoa(), privateKey: khoa() }),
      decryptMetadata: (chunk) => ({ plaintext: chunk, sessionRecord: new Uint8Array([1]) }),
      decryptMessage: (chunk, rec) => { if (!rec) throw new Error("thiếu sessionRecord"); return { plaintext: chunk }; },
    };
    const identityKey = zproto.generateKeyPair();
    const tep = Object.fromEntries(Object.entries(kb.tep).map(([u, ro]) => [u, tepLo(ro)]));
    const ctx = createContext(30, 701);
    Object.assign(ctx, { uid: "8000000000000000001", imei: "imei-gia", secretKey: "khoa-gia", userAgent: "UA", cookie: new CookieJar() });
    Object.assign(ctx.options, {
      logging: false,
      polyfill: async (url) => {
        const b = tep[url];
        if (!b) return { ok: false, status: 404, headers: new Headers() };
        return { ok: true, status: 200, headers: new Headers(), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) };
      },
    });
    const gui = [];
    const nghe = new Set();
    let syncId = null;
    const listener = {
      on: (ev, f) => ev === "sync_event" && nghe.add(f),
      off: (ev, f) => nghe.delete(f),
      sendRequest(cmd, sub, data) {
        if (sub !== 0) throw new Error("sub khác 0");
        if (cmd === 590) {
          syncId = data.syncId;
          kb.su_kien.forEach((e, i) => setTimeout(() => { for (const f of [...nghe]) f(thaySync(e, SYNC, syncId)); }, 5 * (i + 1)));
        }
        gui.push({ cmd, data: thaySync(data, syncId, SYNC) });
        return Promise.resolve({ code: 0, message: "", data: {} });
      },
    };
    const cauHinh = { ...CAU_HINH_PHIEN, ...(kb.cau_hinh ?? {}) };
    const trangThai = [];
    let kq = { chunks: [], errors: [] };
    let thatBai = null;
    try {
      kq = await runSyncSession(ctx, listener, zproto, identityKey, { ...cauHinh, onDeviceStatus: (s) => trangThai.push(s) });
    } catch (e) {
      thatBai = { thong_bao: String(e.message), ma: e.code ?? null };
    }
    if (!/^[A-Za-z0-9]{32}$/.test(syncId)) throw new Error("syncId lạ: " + syncId);
    ca.push({
      ten: kb.ten, cau_hinh: cauHinh, su_kien: kb.su_kien,
      lo_tep_b64: Object.fromEntries(Object.entries(tep).map(([u, b]) => [u, b.toString("base64")])),
      ik: Buffer.from(identityKey.publicKey).toString("base64"), gui, trang_thai: trangThai,
      khuc_b64: kq.chunks.map((c) => Buffer.from(c).toString("base64")), loi: sao(kq.errors), that_bai: thatBai,
    });
  }
  fs.writeFileSync(path.join(DICH, "phien.json"), JSON.stringify(ca, null, 2) + "\n");
  console.log(`phien.json: ${ca.length} kịch bản`);
}

// ---- tron: `syncMessages` trọn vẹn (Task 13) ----
// `syncMessages` thật của zca-js; `dist/sync/zproto.js` thay bằng bản giả qua hook nạp module của Node (`loadZProto` trả
// zproto giả như phần `phien`), listener giả phát sự kiện của phiên thứ k sau 590 thứ k, `decryptGlobalID` giả trả bảng
// id cố định (thiếu `nz-q`, `nz-x`; `nz-2` rỗng).
const tepLoB = (khuc) => Buffer.concat(khuc.flatMap((k) => { const nen = zlib.zstdCompressSync(k); return [u32(nen.length), nen]; }));
const hoiThoai = (id, loai, traLoi, lastTs, gid, cid) =>
  MA.sub(2, MA.st(1, id), MA.vi(2, loai), MA.vi(3, traLoi), MA.vi(4, lastTs), MA.vi(5, gid), MA.vi(6, cid));
const khucHT = (...c) => cat(MA.vi(1, 1), ...c);
const tinPB = ({ s, cid, st = 3, ty = 1, ts, gid, nd, meta }) =>
  MA.sub(2, MA.st(1, s), MA.vi(2, cid), MA.vi(3, st), MA.vi(4, ty), MA.vi(5, ts), MA.vi(6, gid), MA.st(7, nd), ...(meta ? [MA.sub(8, ...meta)] : []));
const phanVung = (id, ...tin) => MA.sub(2, MA.st(1, id), ...tin);
const khucTin = (...pv) => cat(MA.vi(1, 1), ...pv);
const nhacTen = (uid, pos, len, type) => MA.sub(2, MA.st(1, uid), MA.vi(2, pos), MA.vi(3, len), MA.vi(4, type));

async function tronCases() {
  const { register } = await import("node:module");
  const hook = `export async function load(url, ctx, next) {
    if (url.endsWith("/sync/zproto.js")) {
      return { format: "module", shortCircuit: true, source: "export const loadZProto = async () => globalThis.__azZprotoGia;" };
    }
    return next(url, ctx);
  }`;
  register("data:text/javascript," + encodeURIComponent(hook));
  let dem = 0;
  const khoa = () => Uint8Array.from({ length: 32 }, () => dem++ & 255);
  let ik = null;
  globalThis.__azZprotoGia = {
    generateKeyPair: () => { const k = { publicKey: khoa(), privateKey: khoa() }; ik ??= Buffer.from(k.publicKey).toString("base64"); return k; },
    decryptMetadata: (chunk) => ({ plaintext: chunk, sessionRecord: new Uint8Array([1]) }),
    decryptMessage: (chunk, rec) => { if (!rec) throw new Error("thiếu sessionRecord"); return { plaintext: chunk }; },
  };
  const { syncMessagesFactory } = await zca("apis/syncMessages.js");

  const m1 = { s: "nz-1", cid: "1765000100000", st: 4, ts: 1765000100000, gid: "7200000000000000001", nd: "Chào bạn" };
  const m2 = { s: "nz-me", cid: "1765000300000", st: 5, ts: 1765000300000, gid: "7200000000000000002", nd: "Có trích dẫn",
    meta: [MA.sub(4, MA.st(1, ""), MA.st(2, "nz-1"), MA.vi(3, 1765000100000), MA.st(4, "Bạn"), MA.vi(5, "1765000100000"),
      MA.vi(6, "7200000000000000001"), MA.st(7, "Chào bạn"), MA.vi(8, 1))] };
  const m3 = { s: "nz-2", cid: "1765000400000", ts: 1765000400000, gid: "0", nd: "Tin chưa có msgId" };
  const m4 = { s: "nz-1", cid: "1765000500001", ts: 1765000500000, gid: "7200000000000000010", nd: "@Tất cả @Bạn",
    meta: [nhacTen("-1", 0, 7, 1), nhacTen("nz-1", 8, 4, 0), nhacTen("nz-x", 0, 0, 0)] };
  const T = (n) => `https://f21-org.zdn.test/sync/tron-${n}.bin`;
  const tep = {
    [T(0)]: tepLoB([
      khucHT(hoiThoai("nz-1", 1, 1, 1765000300000, "7200000000000000002", "1765000300000"),
        hoiThoai("nz-g", 2, 0, 1765000500000, "7200000000000000010", "1765000500001")),
      khucHT(hoiThoai("nz-1", 1, 1, 1765000350000, "7200000000000000003", "1765000350000"),
        hoiThoai("nz-q", 1, 0, 1765000000000, "7200000000000000020", "1765000000000")),
    ]),
    [T(1)]: tepLoB([khucTin(phanVung("oneone/nz-1", tinPB(m1), tinPB(m2)))]),
    [T(2)]: tepLoB([khucTin(phanVung("group/nz-g", tinPB(m4), tinPB(m3), tinPB({ ...m3, nd: "Tin chưa có msgId (bản sau)" })),
      phanVung("oneone/nz-1", tinPB({ ...m1, nd: "Chào bạn (đã sửa)" })))]),
  };
  const phien = [
    { su_kien: [sk("transfer_status", { status: 4 }), lo(0, 2, true, T(0))] },
    { su_kien: [
      sk("transfer_status", { status: 3 }),
      sk("transfer_status", { status: 4 }),
      lo(0, 2, false, T(1)),
      sk("transfer_error", { idx: 1, isLast: false, errorCode: 9, scopes: [{ partition: "oneone/nz-q" }] }),
      lo(2, 1, true, T(2)),
    ] },
  ];
  const traId = { "nz-1": "1000000000000000001", "nz-g": "2000000000000000002", "nz-me": "8000000000000000001", "nz-2": "" };

  const ctx = createContext(30, 701);
  Object.assign(ctx, { uid: "8000000000000000001", imei: "imei-gia", secretKey: "khoa-gia", userAgent: "UA", cookie: new CookieJar() });
  Object.assign(ctx.options, {
    logging: false,
    polyfill: async (url) => {
      const b = tep[url];
      if (!b) return { ok: false, status: 404, headers: new Headers() };
      return { ok: true, status: 200, headers: new Headers(), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) };
    },
  });
  const gui = [];
  const nghe = new Set();
  let k = 0;
  let syncId = null;
  const listener = {
    on: (ev, f) => ev === "sync_event" && nghe.add(f),
    off: (ev, f) => nghe.delete(f),
    sendRequest(cmd, sub, data) {
      if (cmd === 590) {
        syncId = data.syncId;
        const sid = syncId;
        phien[k++].su_kien.forEach((e, i) => setTimeout(() => { for (const f of [...nghe]) f(thaySync(e, SYNC, sid)); }, 5 * (i + 1)));
      }
      gui.push({ cmd, data: thaySync(data, syncId, SYNC) });
      return Promise.resolve({ code: 0, message: "", data: {} });
    },
  };
  const giaiId = [];
  const api = {
    listener,
    decryptGlobalID: async (ids) => {
      giaiId.push([...ids]);
      return { data: Object.fromEntries(ids.filter((i) => i in traId).map((i) => [i, traId[i]])) };
    },
  };
  const tuyChon = { from: 1764000000000, deviceName: "Máy AutoZalo", confirmTimeout: 5000, batchTimeout: 5000 };
  const tienTrinh = [];
  const ketQua = await syncMessagesFactory(ctx, api)({ ...tuyChon, onProgress: (p) => tienTrinh.push(sao(p)) });
  const out = {
    tuy_chon: tuyChon,
    phien: phien.map((p) => p.su_kien),
    lo_tep_b64: Object.fromEntries(Object.entries(tep).map(([u, b]) => [u, b.toString("base64")])),
    ik, gui, giai_id: giaiId, tra_id: traId, tien_trinh: tienTrinh, ket_qua: sao(ketQua),
  };
  fs.writeFileSync(path.join(DICH, "tron.json"), JSON.stringify(out, null, 2) + "\n");
  console.log(`tron.json: ${ketQua.conversations.length} hội thoại, ${gui.length} lệnh gửi, ${giaiId.length} lần decryptGlobalID`);
}

const PHAN = { khung_gui: khungGui, proto: protoCases, phien: phienCases, tron: tronCases };
const ten = process.argv[2];
if (!PHAN[ten]) {
  console.error(`dùng: node sinh_p5.mjs <${Object.keys(PHAN).join("|")}>`);
  process.exit(1);
}
await PHAN[ten]();
