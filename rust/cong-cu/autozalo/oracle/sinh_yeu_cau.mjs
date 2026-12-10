// Sinh rust/tests/fixtures/autozalo/yeu_cau/*.json (plan P0–P2 Task 11–12, plan P3): chạy hàm thật của zca-js @7d514b9 trên
// `API` dựng với ngữ cảnh giả (khoá giả, uid giả, `language: "vi"`, extraVer/settings theo mẫu P0; service map là
// Proxy trả `["https://<khoá>.zalo.test"]` cho mọi dịch vụ vì các factory đọc `zpwServiceMap.<khoá>[0]` ngay lúc dựng
// `API`). Fetch giả ghi {url, method, body} và trả phản hồi thành công đã mã hoá sẵn (bản rõ: mẫu đã che trong p0_mau/
// hoặc dựng theo kiểu dữ liệu trong zca-js; trường `so_lon_thu` là số > 2^53 thêm vào để thử giữ chữ số).
// `ket_qua_mong_doi` = chuanHoa(bản rõ), không lấy kết quả JSON.parse của zca-js (làm tròn số > 2^53); kết quả của
// zca-js chỉ dùng để chắc hàm trả nguyên `data`.
// Chạy: ./dung_zca.sh /tmp/zca && npm ci && ZCA_DIST=/tmp/zca/dist node sinh_yeu_cau.mjs <nhóm>   (nhóm = tên file trong ca/)
import fs from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { createRequire } from "node:module";
import { chuanHoa, zca, FIXTURE } from "./chung.mjs";
import { UID, mauTho } from "./ca/du_lieu.mjs";

// Đồng hồ cố định cho các hàm dùng giờ (`clientId`, `ts`): bằng `HeThongGia::moi()` bên Rust (plan P3, R7). Ca có `gio_ms`
// chạy ở giờ đó (Rust: `yeu_cau::he_thong_cua_ca`). Giờ địa phương (`setMute` "until8AM") theo múi giờ Việt Nam như máy
// người dùng: `new Date()` không tham số cũng đọc đồng hồ này (1793845800000 = 2026-11-05 09:30 giờ Việt Nam).
const GIO_MAC_DINH = 1793845800000;
let gioHienTai = GIO_MAC_DINH;
process.env.TZ = "Asia/Ho_Chi_Minh";
const DateGoc = Date;
DateGoc.now = () => gioHienTai;
globalThis.Date = class Date extends DateGoc {
  constructor(...a) {
    super(...(a.length ? a : [gioHienTai]));
  }
};

const requireZca = createRequire(path.join(process.env.ZCA_DIST ?? ".", "..", "package.json"));
const { CookieJar } = requireZca("tough-cookie");
const { API } = await zca("apis.js");
const { createContext } = await zca("context.js");
const u = await zca("utils.js");
const { ZaloApiError } = await zca("Errors/ZaloApiError.js");

const DANH_MUC = JSON.parse(fs.readFileSync(path.resolve(FIXTURE, "../../../src/autozalo/danh_muc.json"), "utf8"));

// --- Ngữ cảnh giả -----------------------------------------------------------------------------------------------
const KHOA = Buffer.from(Array.from({ length: 32 }, (_, i) => (i * 11 + 5) & 255)).toString("base64");
const IMEI = "f1e2d3c4-b5a6-4789-9abc-def012345678-0123456789abcdef0123456789abcdef";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36";
const WS = ["wss://ws1-msg.chat.zalo.me"];
const CAI_DAT = {
  features: { socket: JSON.parse(mauTho("caidat_socket.json")), sharefile: JSON.parse(mauTho("caidat_sharefile.json")) },
  keepalive: { alway_keepalive: 1, keepalive_duration: 30, time_deactive: 600 },
};
const EXTRA_VER = { phonebook: 1000000093, conv_label: "1000000000099", friend: 1000000000100 };

const dichVuDaDoc = new Set();
const serviceMap = new Proxy({}, {
  get(_, k) {
    if (typeof k !== "string" || !/^[a-z][a-z_0-9]*$/.test(k)) return undefined;
    dichVuDaDoc.add(k);
    return [`https://${k.replace(/_/g, "-")}.zalo.test`];
  },
});

/** `content-type` trong headers của zca-js (đối tượng thường sau `Object.assign`, hoặc Headers). */
const loaiNoiDung = (headers) =>
  headers instanceof Headers ? headers.get("content-type")
    : Object.entries(headers ?? {}).find(([k]) => k.toLowerCase() === "content-type")?.[1] ?? null;

/** Thân multipart/form-data (npm form-data của zca-js) → [{ten, gia_tri} | {ten, ten_tep, mime, base64}] theo thứ tự,
 *  cùng dạng `giai_multipart` của zalo_gia.py (mime viết thường, thiếu thì "text/plain"). */
function giaiMultipart(loai, than) {
  const ranh = /boundary=(?:"([^"]+)"|([^;\s]+))/.exec(loai);
  const vach = Buffer.from(`--${ranh[1] ?? ranh[2]}`);
  const ra = [];
  let i = than.indexOf(vach);
  while (i !== -1) {
    const dau = i + vach.length;
    if (than.subarray(dau, dau + 2).toString() === "--") break;
    const ke = than.indexOf(vach, dau);
    const phan = than.subarray(dau + 2, ke - 2); // bỏ CRLF sau vạch và trước vạch kế
    const tach = phan.indexOf("\r\n\r\n");
    const dauPhan = phan.subarray(0, tach).toString("utf8");
    const duLieu = phan.subarray(tach + 4);
    const ten = /name="([^"]*)"/.exec(dauPhan)[1];
    const tenTep = /filename="([^"]*)"/.exec(dauPhan)?.[1];
    const mime = (/content-type:\s*([^\r\n;]+)/i.exec(dauPhan)?.[1] ?? "text/plain").trim().toLowerCase();
    ra.push(tenTep == null ? { ten, gia_tri: duLieu.toString("utf8") }
      : { ten, ten_tep: tenTep, mime, base64: duLieu.toString("base64") });
    i = ke;
  }
  return ra;
}

const thamSoGiaiMa = (yc) => {
  const p = yc.body != null ? new URLSearchParams(yc.body).get("params") : new URL(yc.url).searchParams.get("params");
  return p == null ? null : u.decodeAES(KHOA, p);
};

// Mỗi yêu cầu: ghi {url, method, body, tham_so_giai_ma}; `traLoi(yc)` của ca chọn {du_lieu} (thành công) hoặc {loi}
// (lỗi lớp trong), phản hồi mã hoá bằng khoá phiên như Zalo; hoặc {tho: {status?, text, headers?}}: phản hồi thô,
// không phong bì mã hoá (keepAlive, các bước của logout, HEAD của sendVideo/sendVoice).
let yeuCau = [];
let traLoi = null;
const fetchGia = async (url, opts = {}) => {
  const loai = loaiNoiDung(opts.headers);
  const yc = { url, method: opts.method ?? "GET" };
  if (loai?.startsWith("multipart/form-data")) {
    yc.body = null;
    yc.multipart = giaiMultipart(loai, Buffer.from(opts.body));
  } else {
    yc.body = opts.body == null ? null : String(opts.body);
  }
  yc.tham_so_giai_ma = thamSoGiaiMa(yc);
  const tl = traLoi?.(yc);
  if (tl == null) throw new Error("yêu cầu ngoài dự kiến: " + url);
  if (tl.tho != null) {
    yc.phan_hoi = { status: tl.tho.status ?? 200, text: tl.tho.text ?? "" };
    if (tl.tho.headers != null) yc.phan_hoi.headers = tl.tho.headers;
  } else {
    const trong = tl.du_lieu != null ? `{"error_code":0,"error_message":"","data":${tl.du_lieu}}` : JSON.stringify(tl.loi);
    yc.phan_hoi = { status: 200, text: JSON.stringify({ error_code: 0, error_message: "", data: u.encodeAES(KHOA, trong) }) };
  }
  yeuCau.push({ yc, tl });
  return new Response(yc.phan_hoi.text, { status: yc.phan_hoi.status, headers: yc.phan_hoi.headers ?? {} });
};

const ctx = createContext(30, 701);
Object.assign(ctx, {
  uid: UID, imei: IMEI, userAgent: UA, language: "vi", secretKey: KHOA, cookie: new CookieJar(),
  zpwServiceMap: serviceMap, settings: CAI_DAT, extraVer: EXTRA_VER, loginInfo: {},
});
// uploadCallbacks: Map thường (CallbacksMap của zca-js hẹn giờ xoá 5 phút, giữ tiến trình sống).
Object.assign(ctx, { uploadCallbacks: new Map() });
Object.assign(ctx.options, { polyfill: fetchGia, logging: false, checkUpdate: false });

/** Kích thước ảnh PNG (IHDR) hoặc GIF (màn hình logic); ảnh khác hoặc hỏng → null. */
function kichThuocPng(b) {
  if (b.length >= 24 && b.subarray(1, 4).toString() === "PNG") return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (b.length >= 10 && b.subarray(0, 4).toString() === "GIF8") return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
  return null;
}

/** Tham số tệp của AutoZalo `{ten, mime, base64}` → AttachmentSource của zca-js `{data, filename, metadata}` (đệ quy
 *  qua mảng, đối tượng); ảnh có width/height. */
function sangTepZca(v) {
  if (Array.isArray(v)) return v.map(sangTepZca);
  if (v && typeof v === "object") {
    if (typeof v.base64 === "string" && typeof v.ten === "string" && typeof v.mime === "string") {
      const data = Buffer.from(v.base64, "base64");
      return { data, filename: v.ten, metadata: { totalSize: data.length, ...(kichThuocPng(data) ?? {}) } };
    }
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, sangTepZca(x)]));
  }
  return v;
}
const api = new API(ctx, serviceMap, WS);

/** Merge sâu `phu` vào `goc` (đối tượng thường), trả `goc`. */
function gopSau(goc, phu) {
  for (const [k, v] of Object.entries(phu)) {
    goc[k] = v && typeof v === "object" && !Array.isArray(v) && goc[k] && typeof goc[k] === "object" ? gopSau(goc[k], v) : v;
  }
  return goc;
}

/** Đưa `goc` về đúng `sao` mà giữ nguyên các đối tượng con (factory của zca-js giữ tham chiếu, vd. `sharefile` của
 *  uploadAttachment): khoá thừa bị xoá, giá trị khác được ghi lại. */
function khoiPhuc(goc, sao) {
  for (const k of Object.keys(goc)) if (!(k in sao)) delete goc[k];
  for (const [k, v] of Object.entries(sao)) {
    if (v && typeof v === "object" && !Array.isArray(v) && goc[k] && typeof goc[k] === "object" && !Array.isArray(goc[k])) {
      khoiPhuc(goc[k], v);
    } else {
      goc[k] = v;
    }
  }
}

/** Tên tham số theo thứ tự trong chữ ký ở danh mục (tách ở dấu phẩy ngoài cùng). */
function tenThamSo(ham) {
  const chuKy = DANH_MUC.ham.find((h) => h.ten === ham)?.tham_so;
  if (chuKy == null) throw new Error("không có trong danh mục: " + ham);
  const phan = [];
  let sau = 0, dau = 0;
  for (let i = 0; i < chuKy.length; i++) {
    const c = chuKy[i];
    if ("<([{".includes(c)) sau++;
    else if (">)]}".includes(c)) sau--;
    else if (c === "," && sau === 0) { phan.push(chuKy.slice(dau, i)); dau = i + 1; }
  }
  phan.push(chuKy.slice(dau));
  return phan.map((p) => p.trim()).filter(Boolean).map((p) => p.match(/^[A-Za-z_$][\w$]*/)[0]);
}

const nhom = process.argv[2] ?? "a";
// Mỗi nhóm một file `ca/<nhóm>.mjs` export `CA = {<hàm zca-js>: [ca…]}` (plan P3 Task 1).
const { CA } = await import(`./ca/${nhom}.mjs`);
const thuMuc = path.join(FIXTURE, "yeu_cau");
fs.mkdirSync(thuMuc, { recursive: true });
for (const [ham, cacCa] of Object.entries(CA)) {
  const ten = tenThamSo(ham);
  const ra = [];
  for (const ca of cacCa) {
    yeuCau = [];
    traLoi = ca.tra_loi ?? (() => (ca.du_lieu != null ? { du_lieu: ca.du_lieu } : ca.loi != null ? { loi: ca.loi } : null));
    // `nc`: ghi đè ngữ cảnh cho riêng ca (chỉ `settings`, merge sâu), ghi vào fixture thành `ngu_canh_rieng`.
    // `nc.settings` gộp thẳng vào ctx.settings (factory của zca-js giữ tham chiếu tới đối tượng con), xong thì khôi phục
    const caiDatCu = structuredClone(ctx.settings);
    if (ca.nc?.settings) gopSau(ctx.settings, ca.nc.settings);
    gioHienTai = ca.gio_ms ?? GIO_MAC_DINH;
    let kq, loi = null;
    try {
      // `chay(api, dau_vao)`: ca tự gọi (vd. `custom` đăng ký hàm "gọi thô" rồi gọi nó, plan P3 R1). Tham số tệp đổi
      // sang AttachmentSource của zca-js.
      const vao = sangTepZca(ca.dau_vao);
      let xong = false;
      const hua = (async () => {
        try {
          return await (ca.chay ? ca.chay(api, vao) : api[ham](...ten.map((t) => vao[t])));
        } finally {
          xong = true;
        }
      })();
      // `file_done` (uploadAttachment): zca-js đăng ký callback sau khi khúc cuối trả về fileId; gọi callback như
      // khung WebSocket `file_done` tới
      while (ca.file_done != null && !xong) {
        await new Promise((r) => setImmediate(r));
        const cb = ctx.uploadCallbacks.get(String(ca.file_done.fileId));
        if (cb) {
          ctx.uploadCallbacks.delete(String(ca.file_done.fileId));
          cb(ca.file_done);
        }
      }
      kq = await hua;
    } catch (e) {
      loi = e;
    } finally {
      khoiPhuc(ctx.settings, caiDatCu);
      gioHienTai = GIO_MAC_DINH;
    }
    const muc = { dau_vao: ca.dau_vao };
    if (ca.gio_ms != null) muc.gio_ms = ca.gio_ms;
    if (ca.nc) muc.ngu_canh_rieng = ca.nc;
    if (ca.file_done != null) muc.file_done = ca.file_done;
    muc.yeu_cau = yeuCau.map(({ yc }) => yc);
    const cacLoi = yeuCau.filter(({ tl }) => tl.loi != null);
    if (loi != null && yeuCau.length === 0 && loi instanceof ZaloApiError) {
      // zca-js từ chối tham số trước khi gửi request (vd. "Missing keyword")
      muc.loi_tham_so_mong_doi = loi.message;
    } else if (loi != null && loi instanceof ZaloApiError && yeuCau.some(({ tl }) => tl.tho != null)) {
      // phản hồi thô (logout): lỗi do zca-js tự ném; không có mã thì Rust báo mã -1
      muc.loi_mong_doi = { ma: loi.code ?? -1, thong_bao: loi.message };
    } else if (loi != null) {
      if (cacLoi.length === 0 || loi.code !== cacLoi[0].tl.loi.error_code) throw loi;
      muc.loi_mong_doi = { ma: loi.code, thong_bao: loi.message };
    } else if (yeuCau.length === 0) {
      muc.ket_qua_mong_doi = kq;
    } else {
      // bản rõ các phản hồi thành công theo thứ tự yêu cầu → kết quả: giống hệt zca-js khi parse như zca-js (làm
      // tròn), kết quả mong đợi khi parse chính xác (chuanHoa)
      const cacDuLieu = yeuCau.filter(({ tl }) => tl.du_lieu != null || tl.tho != null).map(({ tl }) => tl.du_lieu ?? tl.tho.text);
      const bienDoi = ca.ket_qua ?? ((ds, parse) => parse(ds[0]));
      if (!isDeepStrictEqual(kq, bienDoi(cacDuLieu, JSON.parse))) {
        throw new Error(`${ham}: kết quả zca-js khác phép biến đổi trong oracle: ${JSON.stringify(kq).slice(0, 300)}`);
      }
      muc.ket_qua_mong_doi = bienDoi(cacDuLieu, chuanHoa);
    }
    ra.push(muc);
  }
  fs.writeFileSync(path.join(thuMuc, `${ham}.json`), JSON.stringify({ ham, tham_so: ten, ca: ra }, null, 1) + "\n");
}
const nguCanh = {
  uid: UID, imei: IMEI, ua: UA, language: "vi", api_type: 30, api_version: 701, zpw_enk: KHOA,
  service_map: Object.fromEntries([...dichVuDaDoc].sort().map((k) => [k, serviceMap[k]])),
  ws: WS, settings: CAI_DAT, extra_ver: EXTRA_VER,
};
fs.writeFileSync(path.join(thuMuc, "ngu_canh.json"), JSON.stringify(nguCanh, null, 1) + "\n");
console.log(`ghi ${thuMuc}: nhóm ${nhom}, ${Object.keys(CA).length} hàm, ${dichVuDaDoc.size} dịch vụ`);
