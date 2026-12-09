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

const thamSoGiaiMa = (yc) => {
  const p = yc.body != null ? new URLSearchParams(yc.body).get("params") : new URL(yc.url).searchParams.get("params");
  return p == null ? null : u.decodeAES(KHOA, p);
};

// Mỗi yêu cầu: ghi {url, method, body, tham_so_giai_ma}; `traLoi(yc)` của ca chọn {du_lieu} (thành công) hoặc {loi}
// (lỗi lớp trong), phản hồi mã hoá bằng khoá phiên như Zalo; hoặc {tho: {status?, text}}: phản hồi thô, không phong bì
// mã hoá (keepAlive, các bước của logout).
let yeuCau = [];
let traLoi = null;
const fetchGia = async (url, opts = {}) => {
  const yc = { url, method: opts.method ?? "GET", body: opts.body == null ? null : String(opts.body) };
  yc.tham_so_giai_ma = thamSoGiaiMa(yc);
  const tl = traLoi?.(yc);
  if (tl == null) throw new Error("yêu cầu ngoài dự kiến: " + url);
  if (tl.tho != null) {
    yc.phan_hoi = { status: tl.tho.status ?? 200, text: tl.tho.text };
  } else {
    const trong = tl.du_lieu != null ? `{"error_code":0,"error_message":"","data":${tl.du_lieu}}` : JSON.stringify(tl.loi);
    yc.phan_hoi = { status: 200, text: JSON.stringify({ error_code: 0, error_message: "", data: u.encodeAES(KHOA, trong) }) };
  }
  yeuCau.push({ yc, tl });
  return new Response(yc.phan_hoi.text, { status: yc.phan_hoi.status });
};

const ctx = createContext(30, 701);
Object.assign(ctx, {
  uid: UID, imei: IMEI, userAgent: UA, language: "vi", secretKey: KHOA, cookie: new CookieJar(),
  zpwServiceMap: serviceMap, settings: CAI_DAT, extraVer: EXTRA_VER, loginInfo: {},
});
Object.assign(ctx.options, { polyfill: fetchGia, logging: false, checkUpdate: false });
const api = new API(ctx, serviceMap, WS);

/** Merge sâu `phu` vào `goc` (đối tượng thường), trả `goc`. */
function gopSau(goc, phu) {
  for (const [k, v] of Object.entries(phu)) {
    goc[k] = v && typeof v === "object" && !Array.isArray(v) && goc[k] && typeof goc[k] === "object" ? gopSau(goc[k], v) : v;
  }
  return goc;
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
    const caiDatCu = ctx.settings;
    if (ca.nc?.settings) ctx.settings = gopSau(structuredClone(caiDatCu), ca.nc.settings);
    gioHienTai = ca.gio_ms ?? GIO_MAC_DINH;
    let kq, loi = null;
    try {
      // `chay(api, dau_vao)`: ca tự gọi (vd. `custom` đăng ký hàm "gọi thô" rồi gọi nó, plan P3 R1).
      kq = await (ca.chay ? ca.chay(api, ca.dau_vao) : api[ham](...ten.map((t) => ca.dau_vao[t])));
    } catch (e) {
      loi = e;
    } finally {
      ctx.settings = caiDatCu;
      gioHienTai = GIO_MAC_DINH;
    }
    const muc = { dau_vao: ca.dau_vao };
    if (ca.gio_ms != null) muc.gio_ms = ca.gio_ms;
    if (ca.nc) muc.ngu_canh_rieng = ca.nc;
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
