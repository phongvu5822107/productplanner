// Sinh rust/tests/fixtures/autozalo/yeu_cau/*.json (plan AutoZalo Task 11–12): chạy hàm thật của zca-js @7d514b9 trên
// `API` dựng với ngữ cảnh giả (khoá giả, uid giả, `language: "vi"`, extraVer/settings theo mẫu P0; service map là
// Proxy trả `["https://<khoá>.zalo.test"]` cho mọi dịch vụ vì các factory đọc `zpwServiceMap.<khoá>[0]` ngay lúc dựng
// `API`). Fetch giả ghi {url, method, body} và trả phản hồi thành công đã mã hoá sẵn (bản rõ: mẫu đã che trong p0_mau/
// hoặc dựng theo kiểu dữ liệu trong zca-js; trường `so_lon_thu` là số > 2^53 thêm vào để thử giữ chữ số).
// `ket_qua_mong_doi` = chuanHoa(bản rõ), không lấy kết quả JSON.parse của zca-js (làm tròn số > 2^53); kết quả của
// zca-js chỉ dùng để chắc hàm trả nguyên `data`.
// Chạy: ./dung_zca.sh /tmp/zca && npm ci && ZCA_DIST=/tmp/zca/dist node sinh_yeu_cau.mjs
import fs from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { createRequire } from "node:module";
import { chuanHoa, zca, FIXTURE } from "./chung.mjs";

const requireZca = createRequire(path.join(process.env.ZCA_DIST ?? ".", "..", "package.json"));
const { CookieJar } = requireZca("tough-cookie");
const { API } = await zca("apis.js");
const { createContext } = await zca("context.js");
const u = await zca("utils.js");

const MAU = path.join(FIXTURE, "p0_mau");
const mauTho = (tep) => fs.readFileSync(path.join(MAU, tep), "utf8").trim(); // giữ nguyên chữ số
const DANH_MUC = JSON.parse(fs.readFileSync(path.resolve(FIXTURE, "../../../src/autozalo/danh_muc.json"), "utf8"));

// --- Ngữ cảnh giả -----------------------------------------------------------------------------------------------
const KHOA = Buffer.from(Array.from({ length: 32 }, (_, i) => (i * 11 + 5) & 255)).toString("base64");
const UID = "8123456789012345678";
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
// (lỗi lớp trong); phản hồi mã hoá bằng khoá phiên như Zalo.
let yeuCau = [];
let traLoi = null;
const fetchGia = async (url, opts = {}) => {
  const yc = { url, method: opts.method ?? "GET", body: opts.body == null ? null : String(opts.body) };
  yc.tham_so_giai_ma = thamSoGiaiMa(yc);
  const tl = traLoi?.(yc);
  if (tl == null) throw new Error("yêu cầu ngoài dự kiến: " + url);
  const trong = tl.du_lieu != null ? `{"error_code":0,"error_message":"","data":${tl.du_lieu}}` : JSON.stringify(tl.loi);
  yc.phan_hoi = { status: 200, text: JSON.stringify({ error_code: 0, error_message: "", data: u.encodeAES(KHOA, trong) }) };
  yeuCau.push({ yc, tl });
  return new Response(yc.phan_hoi.text, { status: 200 });
};

const ctx = createContext(30, 701);
Object.assign(ctx, {
  uid: UID, imei: IMEI, userAgent: UA, language: "vi", secretKey: KHOA, cookie: new CookieJar(),
  zpwServiceMap: serviceMap, settings: CAI_DAT, extraVer: EXTRA_VER, loginInfo: {},
});
Object.assign(ctx.options, { polyfill: fetchGia, logging: false, checkUpdate: false });
const api = new API(ctx, serviceMap, WS);

// --- Dữ liệu trả về ----------------------------------------------------------------------------------------------
const HO_SO = (uid, ten, them = "") => `{"userId":"${uid}","username":"<che>","displayName":"${ten}","zaloName":"${ten}",` +
  `"avatar":"https://zalo.test/<che>","bgavatar":"","cover":"https://zalo.test/<che>","gender":0,"dob":0,"sdob":"",` +
  `"status":"","phoneNumber":"10000000095","isFr":1,"isBlocked":0,"lastActionTime":1000000000096,` +
  `"lastUpdateTime":1000000097,"isActive":1,"key":0,"type":0,"isActivePC":1,"isActiveWeb":1,"isValid":1,` +
  `"userKey":"${uid}","accountStatus":0,"oaInfo":null,"user_mode":0,"globalId":"<che>",` +
  `"bizPkg":{"label":null,"pkgId":0},"createdTs":1000000098,"oa_status":null${them}}`;
const DU_LIEU = {
  taiKhoan: `{"profile":${HO_SO(UID, "Nguyễn Văn Thử", ',"so_lon_thu":7161991069879535952')}}`,
  haiHoSo: `{"unchanged_profiles":{"7_0":{"userId":"7"}},"phonebook_version":1000000093,"changed_profiles":{` +
    `"${UID}":${HO_SO(UID, "Nguyễn Văn Thử")},"100000000000000094":${HO_SO("100000000000000094", "Trần Thị Mẫu")}}}`,
  banBe: `[${HO_SO("100000000000000094", "Trần Thị Mẫu", ',"so_lon_thu":-7161991069879535952')},` +
    `${HO_SO("1000000000000000103", "Lê Văn Ví Dụ", ',"ty_le":1.5')}]`,
  banBeTrang2: "[]",
  thongTinNhom: `{"removedsGroup":[],"unchangedsGroup":["7"],"gridInfoMap":{"1000000000000000019":{` +
    `"groupId":"1000000000000000019","name":"Nhóm thử nghiệm","desc":"Mô tả <che>","type":1,"creatorId":"${UID}",` +
    `"version":"1000000000020","avt":"https://zalo.test/<che>","fullAvt":"https://zalo.test/<che>","memberIds":[],` +
    `"adminIds":["100000000000000094"],"currentMems":[],"updateMems":[],"admins":[],"hasMoreMember":1,"subType":0,` +
    `"totalMember":3,"maxMember":1000,"setting":{"blockName":1,"signAdminMsg":1,"addMemberOnly":0,"setTopicOnly":1,` +
    `"enableMsgHistory":1,"joinAppr":1,"lockCreatePost":0,"lockCreatePoll":0,"lockSendMsg":0,"lockViewMember":0,` +
    `"bannFeature":0,"dirtyMedia":0,"banDuration":0},"createdTime":1000000000101,"visibility":0,"globalId":"<che>",` +
    `"e2ee":0,"extraInfo":{"enable_media_store":1},"memVerList":["${UID}_0","100000000000000094_0"],` +
    `"pendingApprove":{"time":0,"uids":null},"so_lon_thu":7161991069879535952}}}`,
  thanhVien: `{"profiles":{"${UID}":{"displayName":"Nguyễn Văn Thử","zaloName":"Văn Thử","avatar":"https://zalo.test/<che>",` +
    `"accountStatus":0,"type":0,"lastUpdateTime":1000000097,"globalId":"<che>","id":"${UID}"},"100000000000000094":{` +
    `"displayName":"Trần Thị Mẫu","zaloName":"Mẫu","avatar":"","accountStatus":0,"type":0,"lastUpdateTime":1000000104,` +
    `"globalId":"<che>","id":"100000000000000094"}},"unchangeds_profile":[]}`,
  online: `{"settings":{"show_online_status":true},"lastOnline":1000000102}`,
};

// --- Các ca -----------------------------------------------------------------------------------------------------
// `dau_vao`: tham số theo tên trong chữ ký zca-js (thiếu khoá = undefined → giá trị mặc định của zca-js).
const NHOM = {
  a: {
    getOwnId: [{ dau_vao: {} }],
    fetchAccountInfo: [{ dau_vao: {}, du_lieu: DU_LIEU.taiKhoan }],
    getUserInfo: [
      { dau_vao: { userId: "100000000000000094" }, du_lieu: mauTho("getUserInfo.json") },
      { dau_vao: { userId: [UID, "100000000000000094_0", "7_2"], avatarSize: 240 }, du_lieu: DU_LIEU.haiHoSo },
    ],
    getAllFriends: [
      { dau_vao: {}, du_lieu: DU_LIEU.banBe },
      { dau_vao: { count: 50, page: 2, avatarSize: 160 }, du_lieu: DU_LIEU.banBeTrang2 },
    ],
    getAllGroups: [{ dau_vao: {}, du_lieu: mauTho("getAllGroups.json") }],
    getGroupInfo: [
      { dau_vao: { groupId: "1000000000000000019" }, du_lieu: DU_LIEU.thongTinNhom },
      // khoá số nhỏ ("123", "7") đứng trước, tăng dần, như thứ tự thuộc tính JS; trùng thì gộp
      { dau_vao: { groupId: ["1000000000000000019", "123", "7", "123"] }, du_lieu: DU_LIEU.thongTinNhom },
    ],
    getGroupMembersInfo: [
      { dau_vao: { memberId: UID }, du_lieu: DU_LIEU.thanhVien },
      { dau_vao: { memberId: [`${UID}_0`, "100000000000000094", "7_1"] }, du_lieu: DU_LIEU.thanhVien },
    ],
    lastOnline: [
      { dau_vao: { uid: "100000000000000094" }, du_lieu: DU_LIEU.online },
      { dau_vao: { uid: "1" }, loi: { error_code: 114, error_message: "Tham số không hợp lệ" } },
    ],
  },
};

// Nhóm B (Task 12). Phép biến đổi `ket_qua(cacDuLieu, parse)` chép từ zca-js (getStickers lấy sticker_id, getLabels /
// getUnreadMark / getListBoard parse chuỗi JSON lồng, getStickersDetail gom các lần thành công).
const CHI_TIET_STICKER = (id, cate) => `{"id":${id},"cateId":${cate},"type":7,"text":"","uri":"","fkey":"","status":1,` +
  `"stickerUrl":"https://zalo.test/<che>","stickerSpriteUrl":"https://zalo.test/<che>","stickerWebpUrl":null,` +
  `"totalFrames":24,"duration":2000,"effectId":0,"checksum":"<che>","ext":1,"source":1,"fss":null,"fssInfo":null,` +
  `"version":0,"extInfo":null}`;
const BANG_TIN = `{"items":[` +
  `{"boardType":1,"data":{"id":"1000000000000000117","type":0,"color":-16777216,"emoji":"","startTime":-1,` +
  `"duration":-1,"params":"{\\"title\\":\\"Ghi chú <che>\\",\\"extra\\":\\"\\"}","creatorId":"${UID}",` +
  `"editorId":"${UID}","createTime":1000000000118,"editTime":1000000000119,"repeat":0}},` +
  `{"boardType":2,"data":{"id":"1000000000000000120","params":"{\\"msgId\\":7161991069879535952,` +
  `\\"client_msg_id\\":\\"1000000000121\\",\\"title\\":\\"<che>\\"}","creatorId":"${UID}"}},` +
  `{"boardType":3,"data":{"poll_id":1000000122,"question":"Ăn trưa ở đâu?","params":"{\\"giu\\":\\"chuỗi\\"}"}},` +
  `{"boardType":1,"data":{"id":"1000000000000000123","params":{"title":"đã là đối tượng"}}}` +
  `],"count":4}`;
NHOM.b = {
  getSettings: [{ dau_vao: {}, du_lieu: `{"view_birthday":1,"online_status":true,"seen_status":1,"receive_message":1,` +
    `"accept_stranger_call":3,"add_friend_via_phone":1,"add_friend_via_qr":1,"add_friend_via_group":1,` +
    `"add_friend_via_contact":1,"display_on_recommend_friend":0,"archivedChatStatus":0,"quickMessageStatus":1}` }],
  getStickers: [
    { dau_vao: { keyword: "xin chào" }, du_lieu: mauTho("getStickers.json"),
      ket_qua: (ds, parse) => { const d = parse(ds[0]); return d.sugg_sticker ? d.sugg_sticker.map((x) => x.sticker_id) : []; } },
    { dau_vao: { keyword: "hihi" }, du_lieu: `{"expired_time":43200,"sugg_sticker":null,"sugg_guggy":null,"sugg_gif":null}`,
      ket_qua: (ds, parse) => { const d = parse(ds[0]); return d.sugg_sticker ? d.sugg_sticker.map((x) => x.sticker_id) : []; } },
  ],
  getStickersDetail: [
    { dau_vao: { stickerIds: 25682 }, du_lieu: CHI_TIET_STICKER(25682, 10606), ket_qua: (ds, parse) => ds.map(parse) },
    { // zca-js bỏ qua sticker lỗi (Promise.allSettled): sid 1 lỗi → chỉ còn hai
      dau_vao: { stickerIds: [25682, 1, 23037] },
      tra_loi: (yc) => {
        const sid = JSON.parse(yc.tham_so_giai_ma).sid;
        return sid === 1 ? { loi: { error_code: 112, error_message: "Sticker không tồn tại" } }
          : { du_lieu: CHI_TIET_STICKER(sid, sid === 25682 ? 10606 : 10398) };
      },
      ket_qua: (ds, parse) => ds.map(parse) },
  ],
  getLabels: [{
    dau_vao: {},
    du_lieu: `{"labelData":"[{\\"id\\":1,\\"text\\":\\"Khách hàng\\",\\"textKey\\":\\"khach_hang\\",` +
      `\\"conversations\\":[\\"g1000000000000000019\\",\\"${UID}\\"],\\"color\\":\\"#FF6905\\",` +
      `\\"offset\\":1,\\"emoji\\":\\"\\",\\"createTime\\":1000000000105,\\"so_lon_thu\\":7161991069879535952}]",` +
      `"version":3,"lastUpdateTime":1000000000106}`,
    ket_qua: (ds, parse) => { const d = parse(ds[0]); return { labelData: parse(d.labelData), version: d.version, lastUpdateTime: d.lastUpdateTime }; },
  }],
  getPinConversations: [{ dau_vao: {}, du_lieu: `{"conversations":["g1000000000000000019","u${UID}"],"version":1000000000107}` }],
  getArchivedChatList: [{ dau_vao: {}, du_lieu: `{"items":[{"id":"1000000000000000019","type":1}],"version":1000000000108}` }],
  getMute: [{ dau_vao: {}, du_lieu: `{"chatEntries":[{"id":"100000000000000094","duration":-1,"startTime":1000000109,` +
    `"systemTime":1000000110,"currentTime":1000000000111,"muteMode":3}],"groupChatEntries":[]}` }],
  getUnreadMark: [
    { dau_vao: {},
      du_lieu: `{"data":"{\\"convsGroup\\":[{\\"id\\":1000000000000000019,\\"cliMsgId\\":1000000000112,` +
        `\\"fromUid\\":0,\\"ts\\":1000000000113}],\\"convsUser\\":[]}","status":0}`,
      ket_qua: (ds, parse) => { const d = parse(ds[0]); return typeof d.data === "string" ? { data: parse(d.data), status: d.status } : d; } },
    { dau_vao: {}, du_lieu: `{"data":{"convsGroup":[],"convsUser":[{"id":100000000000000094,"cliMsgId":1,"fromUid":0,"ts":2}]},"status":0}`,
      ket_qua: (ds, parse) => { const d = parse(ds[0]); return typeof d.data === "string" ? { data: parse(d.data), status: d.status } : d; } },
  ],
  getQuickMessageList: [{ dau_vao: {}, du_lieu: `{"cursor":0,"version":1000000000114,"items":[{"id":1,"keyword":"chao",` +
    `"type":0,"createdTime":1000000000115,"lastModified":1000000000116,"message":{"title":"Xin chào, cảm ơn bạn đã liên hệ",` +
    `"params":null},"media":null}]}` }],
  getListBoard: [
    { dau_vao: { options: {}, groupId: "1000000000000000019" }, du_lieu: BANG_TIN,
      ket_qua: (ds, parse) => {
        const d = parse(ds[0]);
        d.items.forEach((it) => { if (it.boardType != 3 && typeof it.data.params === "string") it.data.params = parse(it.data.params); });
        return d;
      } },
    { dau_vao: { options: { page: null, count: 5 }, groupId: "1000000000000000019" }, du_lieu: `{"items":[],"count":0}` },
  ],
};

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
const thuMuc = path.join(FIXTURE, "yeu_cau");
fs.mkdirSync(thuMuc, { recursive: true });
for (const [ham, cacCa] of Object.entries(NHOM[nhom])) {
  const ten = tenThamSo(ham);
  const ra = [];
  for (const ca of cacCa) {
    yeuCau = [];
    traLoi = ca.tra_loi ?? (() => (ca.du_lieu != null ? { du_lieu: ca.du_lieu } : ca.loi != null ? { loi: ca.loi } : null));
    let kq, loi = null;
    try {
      kq = await api[ham](...ten.map((t) => ca.dau_vao[t]));
    } catch (e) {
      loi = e;
    }
    const muc = { dau_vao: ca.dau_vao, yeu_cau: yeuCau.map(({ yc }) => yc) };
    const cacLoi = yeuCau.filter(({ tl }) => tl.loi != null);
    if (loi != null) {
      if (cacLoi.length === 0 || loi.code !== cacLoi[0].tl.loi.error_code) throw loi;
      muc.loi_mong_doi = { ma: loi.code, thong_bao: loi.message };
    } else if (yeuCau.length === 0) {
      muc.ket_qua_mong_doi = kq;
    } else {
      // bản rõ các phản hồi thành công theo thứ tự yêu cầu → kết quả: giống hệt zca-js khi parse như zca-js (làm
      // tròn), kết quả mong đợi khi parse chính xác (chuanHoa)
      const cacDuLieu = yeuCau.filter(({ tl }) => tl.du_lieu != null).map(({ tl }) => tl.du_lieu);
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
console.log(`ghi ${thuMuc}: nhóm ${nhom}, ${Object.keys(NHOM[nhom]).length} hàm, ${dichVuDaDoc.size} dịch vụ`);
