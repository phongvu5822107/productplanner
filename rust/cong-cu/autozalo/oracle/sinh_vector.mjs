// Sinh rust/tests/fixtures/autozalo/vector_mahoa.json từ zca-js @7d514b9 (plan AutoZalo Task 3).
// Chạy: ./dung_zca.sh /tmp/zca && npm ci && ZCA_DIST=/tmp/zca/dist node sinh_vector.mjs
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { chuanHoa, zca, FIXTURE } from "./chung.mjs";

const require = createRequire(import.meta.url);
const pako = require("pako");
const JSONbigMacDinh = require("json-bigint"); // như zca-js: số lớn thành BigNumber, stringify ra đủ chữ số

const u = await zca("utils.js");
Date.now = () => 1733300000000;

/** JS undefined không có trong JSON: ghi thành {"$undefined": true} (mahoa.rs hiểu dấu này). */
const thayUndefined = (p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v === undefined ? { $undefined: true } : v]));
const voiRandom = (day, f) => {
  const goc = Math.random;
  const q = [...day];
  Math.random = () => q.shift();
  try { return f(); } finally { Math.random = goc; }
};

const out = { commit: "7d514b9c1b761521d5763a391858efe64b291430", ghi_chu: "sinh bởi rust/cong-cu/autozalo/oracle/sinh_vector.mjs" };

// 1. getSignKey: số, chuỗi, bool, undefined, null/mảng/số thực (cả dạng mũ của JS: 1e+21, 1e-7)
out.sign_key = [
  ["getserverinfo", { imei: "abc-123", type: 30, client_version: 695, computer_name: "Web", sp_mtn: -1, bkt: -1 }],
  ["getlogininfo", { zcid: "AB12", zcid_ext: "a1b2", enc_ver: "v2", params: "x+/=", type: 30, client_version: 699 }],
  ["thu_chuoi", { ten: "Xin chào 👋", ma: "Ω-漢", rong: "" }],
  ["thu_bool", { b: true, a: false, c: 0 }],
  ["thu_undefined", { a: 1, b: undefined, c: "z" }],
  ["thu_null_mang", { n: null, m: [1, "a", null, [2, 3]], f: 1.5, am: -0.25, lon: 1e21, nho: 1e-7, tp: 0.1 + 0.2, bien: 2 ** 53 + 2 }],
].map(([loai, p]) => ({ loai, tham_so: thayUndefined(p), mong_doi: u.getSignKey(loai, p).toString() }));

// 2. encodeAES / decodeAES: khoá 16, 24, 32 byte; một ca giải từ chuỗi đã mã hoá phần trăm
const khoa = (n, f) => Buffer.from(Array.from({ length: n }, (_, i) => f(i) & 255)).toString("base64");
out.aes = [
  [khoa(16, (i) => i), JSON.stringify({ keyword: "hello", gif: 1, guggy: 0, imei: "imei-xyz" }), false],
  [khoa(24, (i) => 200 - i * 3), "Xin chào 👋 tiếng Việt", false],
  [khoa(32, (i) => 255 - i), JSON.stringify({ phonebook_version: 12, friend_pversion_map: ["8301234567890123456_0"], language: "vi" }), false],
  [khoa(32, (i) => i * 7 + 1), "a+b/c=d?e&f", true],
].map(([k, banRo, phanTram]) => {
  const banMa = u.encodeAES(k, banRo);
  const giaiTu = phanTram ? encodeURIComponent(banMa) : banMa;
  return { khoa: k, ban_ro: banRo, ban_ma: banMa, giai_tu: giaiTu, mong_doi_giai: u.decodeAES(k, giaiTu) };
});

// 3. ParamsEncryptor (zcid, zcid_ext ép bằng Math.random, khoá suy ra, mã hoá dữ liệu đăng nhập)
out.params_encryptor = [
  [30, "imei-xyz", 1733300000000, [0.9, 0xa1b2c3d4e5f6 / 2 ** 48]],
  [24, "f1e2d3c4-b5a6-4789-9abc-def012345678-0123456789abcdef0123456789abcdef", 1733311111111, [0.0, 0x123456789abc / 2 ** 48]],
].map(([loai, imei, first, day]) => {
  const pe = voiRandom(day, () => new u.ParamsEncryptor({ type: loai, imei, firstLaunchTime: first }));
  const ts = pe.getParams();
  const k = pe.getEncryptKey();
  const banRo = JSON.stringify({ computer_name: "Web", imei, language: "vi", ts: first });
  return { loai, imei, first_launch: first, zcid_ext: ts.zcid_ext,
           mong_doi: { zcid: ts.zcid, zcid_ext: ts.zcid_ext, enc_ver: ts.enc_ver, khoa: k, ban_ro: banRo,
                       ban_ma: u.ParamsEncryptor.encodeAES(k, banRo, "base64", false) } };
});

// 4. decryptResp: JSON và chuỗi không phải JSON
const khoaResp = out.params_encryptor[0].mong_doi.khoa;
out.decrypt_resp = [
  JSON.stringify({ error_code: 0, error_message: "", data: { zpw_enk: "AAAA", uid: "123", n: 1234567890123456, ten: "Việt 👋" } }),
  "khong phai json ✓",
].map((banRo) => {
  const banMa = encodeURIComponent(u.ParamsEncryptor.encodeAES(khoaResp, banRo, "base64", false));
  const kq = u.decryptResp(khoaResp, banMa);
  return { khoa: khoaResp, ban_ma: banMa, mong_doi: typeof kq === "string" ? kq : chuanHoa(JSON.stringify(kq)) };
});

// 5. decodeEventData: encrypt 0 (JSON), 1 (base64 + gzip), 2 (GCM + zlib, mã hoá phần trăm), 3 (GCM)
const khoaGcm = Buffer.from(Array.from({ length: 32 }, (_, i) => (i * 11 + 5) & 255));
const iv = Buffer.from(Array.from({ length: 16 }, (_, i) => i + 100));
const aad = Buffer.from(Array.from({ length: 16 }, (_, i) => 200 - i));
async function gcm(raw) {
  const k = await crypto.subtle.importKey("raw", khoaGcm, { name: "AES-GCM" }, false, ["encrypt"]);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: aad, tagLength: 128 }, k, raw));
  return Buffer.concat([iv, aad, Buffer.from(c)]).toString("base64");
}
const vanBan = '{"data":{"msgs":[{"msgId":"7161991069879535952","cliMsgId":7161991069879535952,"content":"Xin chào 👋 tiếng Việt","n":1234567890123456,"ts":"1733300000000"}]},"error_code":0}';
const vanBan0 = '{"data":{"content":"Xin chào 👋 tiếng Việt","n":1234567890123456},"error_code":0}'; // JSON.parse: không có số > 2^53
const utf8 = (s) => Buffer.from(s, "utf8");
const goi = [
  [{ data: vanBan0, encrypt: 0 }, null],
  [{ data: Buffer.from(pako.gzip(utf8(vanBan))).toString("base64"), encrypt: 1 }, null],
  [{ data: encodeURIComponent(await gcm(Buffer.from(pako.deflate(utf8(vanBan))))), encrypt: 2 }, khoaGcm.toString("base64")],
  [{ data: encodeURIComponent(await gcm(utf8(vanBan))), encrypt: 3 }, khoaGcm.toString("base64")],
];
out.su_kien = [];
for (const [g, k] of goi) {
  const kq = await u.decodeEventData(g, k ?? undefined);
  const chuoi = g.encrypt === 0 ? JSON.stringify(kq) : JSONbigMacDinh.stringify(kq);
  out.su_kien.push({ goi: g, khoa: k, mong_doi: chuanHoa(chuoi) });
}

// 6. Task 6: chuỗi form (URLSearchParams), makeURL, nhận apiType/apiVersion từ bundle, ngữ cảnh phiên đầy đủ
out.form = ["a b+c", "Xin chào 👋", "*-._~!'()", "a=b&c=d", "%41/?#", ""].map((s) => ({
  vao: s, mong_doi: new URLSearchParams([["k", s]]).toString().slice(2),
}));
const ctxPhienBan = { API_VERSION: 701, API_TYPE: 30 };
out.url = [
  ["https://x.zalo.me/api?a=1", {}, true],
  ["https://x.zalo.me/api?zpw_ver=1&a=1", {}, true],
  ["https://x.zalo.me/api", { b: "x y", c: 7, d: "AB+/=" }, false],
  ["https://x.zalo.me/api?zpw_ver=701&zpw_type=30", { params: "AB+/=" }, true],
  ["https://x.zalo.me/api?a=b%20c+d&e", { f: "Việt" }, true],
].map(([base, thamSo, phienBan]) => ({ base, tham_so: Object.entries(thamSo).map(([k, v]) => [k, String(v)]),
  them_phien_ban: phienBan, mong_doi: u.makeURL(ctxPhienBan, base, thamSo, phienBan) }));

const { fetchApiVersion } = await zca("apiVersion.js");
const { Zalo } = await zca("index.js");
const traLoi = (text, status = 200) => new Response(text, { status, headers: { "content-type": "application/json" } });
const URL_BUNDLE = "https://zalo-chat-static.zadn.vn/v1/lazy/default-embed-render.2d792f06c15896ea.js";
const URL_MAIN = "https://zalo-chat-static.zadn.vn/v1/main.0123abcd.js";
// fetchApiVersion nhớ kết quả theo URL bundle: mỗi ca một URL riêng
const urlBundle = (i) => URL_BUNDLE.replace("2d792f06c15896ea", `2d792f06c15896e${i}`);
const html = (ten, ub = URL_BUNDLE) => `<!DOCTYPE html><html><head><script>window.__ZaBUNDLENAME__ = '${ten}';</script>` +
  `<script src="${URL_MAIN}"></script><script src="${ub}"></script></head><body></body></html>`;
const fetchTinh = (htmlTrang, bundle, ub = URL_BUNDLE) => async (url) => {
  if (url === "https://chat.zalo.me/") return new Response(htmlTrang, { status: 200 });
  if (url === ub) return new Response(bundle, { status: 200 });
  if (url === URL_MAIN) return new Response('console.log("main");', { status: 200 });
  return new Response("", { status: 404 });
};
const ctxGia = (polyfill) => ({ options: { polyfill, logging: false }, cookie: undefined, userAgent: "UA", API_TYPE: 30, API_VERSION: 695 });
out.bundle = [];
for (const [i, [ten, bundle]] of [...[
  ["WEB", 'var c={env:"prod",apiVersion:701,apiType:"embed"===__ZaBUNDLENAME__?31:30,x:1};'],
  ["embed", 'var c={env:"prod",apiVersion:701,apiType:"embed"===__ZaBUNDLENAME__?31:30,x:1};'],
  ["WEB", "var c={apiVersion:690,apiType:24};"],
  ["WEB", "var c={xapiVersion:1,apiType:30};"],
  ["WEB", 'var c={apiVersion:0,apiType:"embed"===__ZaBUNDLENAME__?31:30};'],
].entries()]) {
  const ub = urlBundle(i);
  const kq = await fetchApiVersion(ctxGia(fetchTinh(html(ten, ub), bundle, ub)));
  out.bundle.push({ ten_bundle: ten, html: html(ten, ub), url_bundle: ub, script: bundle, mong_doi: kq ? [kq.apiType, kq.apiVersion] : null });
}

// Ngữ cảnh phiên: chạy Zalo.login của zca-js với fetch giả; ghi các yêu cầu và phản hồi để Rust phát lại
const IMEI = "f1e2d3c4-b5a6-4789-9abc-def012345678-0123456789abcdef0123456789abcdef"; // 69 ký tự như z_uuid thật
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36";
const ZCID_EXT = "a1b2c3d4e5f6";
const BUNDLE_NC = 'var c={env:"prod",apiVersion:701,apiType:"embed"===__ZaBUNDLENAME__?31:30,x:1};';
const CAI_DAT = { features: { dr_config: { supportMaintenance: 1, bucketId: 42 }, socket: { retries: {} },
  sharefile: { chunk_size_file: 2097152 } }, keepalive: { alway_keepalive: 1 } };
const SERVER_TRUOC = { error_code: 0, error_message: "", data: { setttings: CAI_DAT, extra_ver: { phonebook: 3 } } };
const SERVER_SAU = { error_code: 0, error_message: "",
  data: { setttings: CAI_DAT, extra_ver: { phonebook: 12, conv_label: "v3", big: "7161991069879535952" } } };
const LOGIN_INFO = { error_code: 0, error_message: "", data: {
  zpw_enk: Buffer.from(Array.from({ length: 32 }, (_, i) => (i * 7 + 3) & 255)).toString("base64"),
  uid: "8123456789012345678",
  // API của zca-js đọc zpwServiceMap.<dịch vụ>[0] lúc dựng: đủ mọi dịch vụ các hàm dùng
  zpw_service_map_v3: Object.fromEntries([...new Set(fs.readdirSync(path.join(process.env.ZCA_DIST, "apis"))
    .filter((f) => f.endsWith(".js"))
    .flatMap((f) => [...fs.readFileSync(path.join(process.env.ZCA_DIST, "apis", f), "utf8").matchAll(/zpwServiceMap\.([a-z_0-9]+)/g)]
      .map((m) => m[1])))].sort().map((k) => [k, [`https://tt-${k.replace(/_/g, "-")}-wpa.chat.zalo.me`]])),
  zpw_ws: ["wss://ws1-msg.chat.zalo.me", "wss://ws2-msg.chat.zalo.me"], viewerkey: "VK-gia" } };
const khoaTuUrl = (url) => {
  const q = new URL(url).searchParams;
  const zcid = q.get("zcid"), ext = q.get("zcid_ext");
  if (ext !== ZCID_EXT) throw new Error(`zcid_ext ${ext} khác ${ZCID_EXT}: ép Math.random hỏng`);
  const le = (s, chan) => [...s].filter((_, i) => (i % 2 === 0) === chan);
  const md5 = crypto.createHash("md5").update(ext).digest("hex").toUpperCase();
  return le(md5, true).slice(0, 8).join("") + le(zcid, true).slice(0, 12).join("") + le(zcid, false).reverse().slice(0, 12).join("");
};
const yeuCau = [];
const fetchPhien = async (url, opts = {}) => {
  const tinh = await fetchTinh(html("WEB"), BUNDLE_NC)(url);
  if (tinh.status === 200) return tinh;
  let text;
  if (url.startsWith("https://wpa.chat.zalo.me/api/login/getServerInfo")) {
    text = JSON.stringify(new URL(url).searchParams.has("floatMenuPos") ? SERVER_SAU : SERVER_TRUOC);
  } else if (url.startsWith("https://wpa.chat.zalo.me/api/login/getLoginInfo")) {
    text = JSON.stringify({ error_code: 0, error_message: "",
      data: u.ParamsEncryptor.encodeAES(khoaTuUrl(url), JSON.stringify(LOGIN_INFO), "base64", false) });
  } else throw new Error("yêu cầu lạ " + url);
  yeuCau.push({ url, method: opts.method ?? "GET", body: opts.body ?? null, phan_hoi: { status: 200, text } });
  return traLoi(text);
};
const ngauNhienGoc = Math.random;
const hangNgauNhien = [0.9, 0xa1b2c3d4e5f6 / 2 ** 48];
Math.random = () => (hangNgauNhien.length ? hangNgauNhien.shift() : 0.5);
let api;
try {
  api = await new Zalo({ polyfill: fetchPhien, checkUpdate: false, logging: false }).login({
    cookie: [{ key: "zpw_sek", value: "gia", domain: "chat.zalo.me", path: "/" }], imei: IMEI, userAgent: UA, language: "vi" });
} finally {
  Math.random = ngauNhienGoc;
}
const nc = api.getContext();
out.ngu_canh = {
  imei: IMEI, ua: UA, epoch: 1733300000000, zcid_ext: ZCID_EXT, html: html("WEB"), url_bundle: URL_BUNDLE, url_main: URL_MAIN,
  bundle: BUNDLE_NC, yeu_cau: yeuCau,
  mong_doi: chuanHoa(JSON.stringify({ language: nc.language, api_type: nc.API_TYPE, api_version: nc.API_VERSION,
    zpw_enk: nc.secretKey, uid: nc.uid, service_map: api.zpwServiceMap, ws: api.listener.urls,
    settings: nc.settings, extra_ver: nc.extraVer })),
};

const dich = path.join(FIXTURE, "vector_mahoa.json");
fs.writeFileSync(dich, JSON.stringify(out, null, 1) + "\n");
console.log(`ghi ${dich}: sign_key ${out.sign_key.length}, aes ${out.aes.length}, params_encryptor ${out.params_encryptor.length}, ` +
            `decrypt_resp ${out.decrypt_resp.length}, su_kien ${out.su_kien.length}, form ${out.form.length}, url ${out.url.length}, ` +
            `bundle ${out.bundle.length}, ngu_canh ${out.ngu_canh.yeu_cau.length} yêu cầu`);
