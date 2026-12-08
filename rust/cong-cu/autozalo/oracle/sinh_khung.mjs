// Sinh rust/tests/fixtures/autozalo/khung/*.json (plan AutoZalo Task 7): chạy `Listener` thật của zca-js @7d514b9
// (selfListen = true) nối tới một WebSocketServer cục bộ, phát khung tổng hợp (bản rõ đã che trong p0_mau/ hoặc
// dựng theo kiểu dữ liệu trong listen.ts), mã hoá lại bằng khoá GCM giả + pako, đóng khung 4 byte; ghi các sự kiện
// zca-js phát ra cho từng khung (đã qua chuanHoa).
// Chạy: ./dung_zca.sh /tmp/zca && npm ci && ZCA_DIST=/tmp/zca/dist node sinh_khung.mjs
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { chuanHoa, zca, FIXTURE } from "./chung.mjs";

const require = createRequire(import.meta.url);
const pako = require("pako");
const JSONbig = require("json-bigint"); // như decodeEventData: số > 15 chữ số thành BigNumber; stringify in đủ chữ số
const requireZca = createRequire(path.join(process.env.ZCA_DIST, "..", "package.json"));
const { WebSocketServer } = requireZca("ws");
const { CookieJar } = requireZca("tough-cookie");

const { Listener } = await zca("apis/listen.js");
const { createContext } = await zca("context.js");

const UID = "8000000000000000001"; // uid của "tôi"
const KHOA = Buffer.from(Array.from({ length: 32 }, (_, i) => (i * 13 + 7) & 255)).toString("base64");
const P0 = path.join(FIXTURE, "p0_mau");
const DICH = path.join(FIXTURE, "khung");

const iv = Buffer.from(Array.from({ length: 16 }, (_, i) => i + 40));
const aad = Buffer.from(Array.from({ length: 16 }, (_, i) => 230 - i));
async function gcm(raw) {
  const k = await crypto.subtle.importKey("raw", Buffer.from(KHOA, "base64"), { name: "AES-GCM" }, false, ["encrypt"]);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: aad, tagLength: 128 }, k, raw));
  return Buffer.concat([iv, aad, Buffer.from(c)]).toString("base64");
}
/** Gói ngoài cho bản rõ `vanBan` (chuỗi JSON): encrypt 1 = base64(gzip), 2 = phần trăm(base64(GCM(zlib))), 3 = như 2 không nén. */
async function goi(vanBan, encrypt = 2) {
  const raw = Buffer.from(vanBan, "utf8");
  let data;
  if (encrypt === 1) data = Buffer.from(pako.gzip(raw)).toString("base64");
  else if (encrypt === 2) data = encodeURIComponent(await gcm(Buffer.from(pako.deflate(raw))));
  else data = encodeURIComponent(await gcm(raw));
  return { encrypt, data, error_message: "", error_code: 0 };
}
function khung(version, cmd, subCmd, ngoai) {
  const than = Buffer.from(typeof ngoai === "string" ? ngoai : JSON.stringify(ngoai), "utf8");
  const dau = Buffer.alloc(4);
  dau.writeUInt8(version, 0);
  dau.writeUInt16LE(cmd, 1);
  dau.writeUInt8(subCmd, 3);
  return Buffer.concat([dau, than]);
}
const p0 = (ten) => JSON.stringify(JSON.parse(fs.readFileSync(path.join(P0, ten), "utf8")).du_lieu);
const boc = (data) => JSON.stringify({ error_code: 0, error_message: "", data });

const tin = (msgId, uidFrom, idTo, content, them = {}) => ({
  actionId: String(Number(msgId) - 1), msgId, cliMsgId: String(Number(msgId) + 7), msgType: "webchat", uidFrom, idTo,
  dName: "Bạn A", ts: "1733300000123", status: 1, content, notify: "1", ttl: 0, userId: "0", uin: "0", topOut: "0",
  topOutTimeOut: "0", topOutImprTimeOut: "0", paramsExt: { countUnread: 1, containType: 0, platformType: 1 }, cmd: 501,
  st: 3, at: 5, realMsgId: "0", ...them });
const NHOM = "5123456789012345678";
const BAN = "8123456789012345678";
const thuHoi = { globalMsgId: 7161991069, cliMsgId: 1733300000100, deleteMsg: 1, srcId: 0, destId: 0 };
const thanhVien = (id) => ({ id, dName: "Người " + id.slice(-2), avatar: "", type: 0, avatar_25: "" });

// Bản rõ tiếng Việt, emoji, id 19 chữ số dạng số (BigNumber ở zca-js)
const VAN_BAN_TV = `{"error_code":0,"error_message":"","data":{"lastActionId":"7161991069879535951","more":0,"msgs":[` +
  `{"actionId":"7161991069879535951","msgId":"7161991069879535952","cliMsgId":"1733300000123","msgType":"webchat",` +
  `"uidFrom":"${BAN}","idTo":"0","dName":"Bạn A","ts":"1733300000123","status":1,"content":"Xin chào 👋 tiếng Việt",` +
  `"notify":"1","ttl":0,"userId":"0","uin":"0","topOut":"0","topOutTimeOut":"0","topOutImprTimeOut":"0",` +
  `"paramsExt":{"countUnread":1,"containType":0,"platformType":1},"cmd":501,"st":3,"at":5,"realMsgId":"0",` +
  `"quote":{"ownerId":${BAN},"cliMsgId":1733299999000,"globalMsgId":7161991069879535900,"cliMsgType":1,"ts":1733299999000,` +
  `"msg":"Tin cũ ✓","attach":"","fromD":"Tôi","ttl":0},"so16":1234567890123456}]}}`;

const CA = [
  { ten: "1_1_1_khoa", tieu_de: [1, 1, 1], ngoai: async () => ({ key: KHOA, ...(await goi("{}")) }) },
  { ten: "1_501_0_p0", tieu_de: [1, 501, 0], ngoai: () => goi(p0("khung_1_501_0.json")) },
  { ten: "1_501_0_tieng_viet", tieu_de: [1, 501, 0], ngoai: () => goi(VAN_BAN_TV) },
  { ten: "1_501_0_thu_hoi", tieu_de: [1, 501, 0], ngoai: () => goi(boc({ msgs: [tin("1000000000201", BAN, "0", thuHoi)] })) },
  { ten: "1_551_0_cua_toi", tieu_de: [1, 551, 0], ngoai: () => goi(boc({ msgs: [
      tin("1000000000301", "0", BAN, "Tin của tôi"), tin("1000000000302", "0", BAN, { ...thuHoi, deleteMsg: 2 })] })) },
  { ten: "1_521_0_nhom", tieu_de: [1, 521, 0], ngoai: () => goi(boc({ groupMsgs: [
      tin("1000000000401", BAN, NHOM, "@Tôi chào nhóm", { mentions: [{ uid: UID, pos: 0, len: 4, type: 0 }],
        quote: { ownerId: 1000000001, cliMsgId: 1733299999001, globalMsgId: 7161991069, cliMsgType: 1, ts: 1733299999001,
                 msg: "Câu hỏi", attach: "", fromD: "Tôi", ttl: 0 } }),
      tin("1000000000402", "0", NHOM, { ...thuHoi, deleteMsg: 3 })] })) },
  { ten: "1_601_0_file_done", tieu_de: [1, 601, 0], ngoai: () => goi(boc({ controls: [
      { content: { act_type: "file_done", act: "file_done", fileId: 4412345, data: { url: "https://f.zalo.test/tep.pdf" } } }] })) },
  { ten: "1_601_0_nhom", tieu_de: [1, 601, 0], ngoai: () => goi(boc({ controls: [
      { content: { act_type: "group", act: "join_reject", data: JSON.stringify({ groupId: NHOM }) } },
      { content: { act_type: "group", act: "join", data: JSON.stringify({ subType: 1, groupId: NHOM, creatorId: BAN,
          groupName: "Nhóm Việt", sourceId: BAN, updateMembers: [thanhVien(UID)], time: "1733300000500" }) } },
      { content: { act_type: "group", act: "update_setting", data: { groupId: NHOM, sourceId: BAN, updateMembers: [thanhVien(BAN)],
          groupSetting: { blockName: 1 }, time: "1733300000600" } } },
      { content: { act_type: "group", act: "new_pin_topic", data: JSON.stringify({ group_id: NHOM, actorId: UID,
          topic: { type: 0, title: "Ghim" } }) } },
      { content: { act_type: "group", act: "join_request", data: { groupId: NHOM, uids: [BAN], totalPending: 1, time: "1" } } },
      { content: { act_type: "group", act: "accept_remind", data: { group_id: NHOM, updateMembers: [UID], topicId: "9" } } },
      { content: { act_type: "group", act: "la_hoan_toan", data: { groupId: NHOM, sourceId: "0" } } }] })) },
  { ten: "1_601_0_ban_be", tieu_de: [1, 601, 0], ngoai: () => goi(boc({ controls: [
      { content: { act_type: "fr", act: "req", data: JSON.stringify({ toUid: UID, fromUid: BAN }) } },
      { content: { act_type: "fr", act: "req_v2", data: JSON.stringify({ toUid: UID, fromUid: BAN, src: 30,
          message: { msg: "Kết bạn nhé 👋", reqmsg: "Kết bạn nhé 👋", isSeenFriendReq: false } }) } },
      { content: { act_type: "fr", act: "add", data: BAN } },
      { content: { act_type: "fr", act: "block", data: BAN } },
      { content: { act_type: "fr", act: "seen_fr_req", data: JSON.stringify([BAN]) } },
      { content: { act_type: "fr", act: "pin_create", data: JSON.stringify({ topic: { type: 2,
          params: JSON.stringify({ title: "Ghim chat" }) }, actorId: UID, conversationId: BAN }) } },
      { content: { act_type: "fr", act: "la", data: JSON.stringify({ x: 1 }) } }] })) },
  { ten: "1_601_0_dong_bo", tieu_de: [1, 601, 0], ngoai: () => goi(boc({ controls: [
      { content: { act_type: "transfer_sync2", act: "sync_start", data: JSON.stringify({ deviceId: "may-b", total: 12 }) } },
      { content: { act_type: "transfer_sync2", act: "sync_end", data: null } },
      { content: { act_type: "khac", act: "x", data: {} } }] })) },
  { ten: "1_612_0_reaction", tieu_de: [1, 612, 0], ngoai: () => goi(boc({
      reacts: [{ actionId: "1000000000501", msgId: "1000000000502", cliMsgId: "1000000000503", msgType: "chat.reaction",
        uidFrom: BAN, idTo: "0", dName: "Bạn A", ts: "1733300000700", ttl: 0,
        content: JSON.stringify({ rMsg: [{ gMsgID: "1000000000016", cMsgID: "1000000000017", msgType: 1 }], rIcon: "/-heart", rType: 3, source: 6 }) }],
      reactGroups: [{ actionId: "1000000000511", msgId: "1000000000512", cliMsgId: "1000000000513", msgType: "chat.reaction",
        uidFrom: "0", idTo: NHOM, dName: "Tôi", ts: "1733300000800", ttl: 0,
        content: JSON.stringify({ rMsg: [{ gMsgID: "1000000000401", cMsgID: "1000000000408", msgType: 1 }], rIcon: ":>", rType: 2, source: 6 }) }],
    }), 3) },
  { ten: "1_610_1_p0", tieu_de: [1, 610, 1], ngoai: () => goi(p0("khung_1_610_1.json")) },
  { ten: "1_611_1_reaction_cu", tieu_de: [1, 611, 1], ngoai: () => goi(boc({ reactGroups: [
      { actionId: "1000000000521", msgId: "1000000000522", cliMsgId: "1000000000523", msgType: "chat.reaction", uidFrom: BAN,
        idTo: NHOM, dName: "Bạn A", ts: "1733300000900", ttl: 0, content: { rMsg: [], rIcon: "/-strong", rType: 1, source: 6 } }] })) },
  { ten: "1_510_1_p0", tieu_de: [1, 510, 1], ngoai: () => goi(p0("khung_1_510_1.json")) },
  { ten: "1_511_1_tin_cu", tieu_de: [1, 511, 1], ngoai: () => goi(boc({ groupMsgs: [tin("1000000000601", "0", NHOM, "Tin cũ trong nhóm")] })) },
  { ten: "1_602_0_typing", tieu_de: [1, 602, 0], ngoai: () => goi(boc({ actions: [
      { act_type: "typing", act: "typing", data: `"uid":"${BAN}","ts":"1733300001000","isPC":0` },
      { act_type: "typing", act: "gtyping", data: `"uid":"${BAN}","ts":"1733300001100","isPC":1,"gid":"${NHOM}"` },
      { act_type: "khac", act: "typing", data: "" }] }), 1) },
  { ten: "1_502_0_da_xem", tieu_de: [1, 502, 0], ngoai: () => goi(boc({
      delivereds: [{ msgId: "1000000000701", seen: 0, deliveredUids: [BAN], seenUids: [], realMsgId: "0", mSTs: 1733300001200 }],
      seens: [{ idTo: BAN, msgId: "1000000000701", realMsgId: "0" }] })) },
  { ten: "1_522_0_da_xem_nhom", tieu_de: [1, 522, 0], ngoai: () => goi(boc({
      delivereds: [{ msgId: "1000000000801", seen: 0, deliveredUids: [UID, BAN], seenUids: [], realMsgId: "0", mSTs: 1733300001300, groupId: NHOM }],
      groupSeens: [{ msgId: "1000000000801", groupId: NHOM, seenUids: [BAN] }, { msgId: "1000000000802", groupId: NHOM, seenUids: [UID] }] })) },
  { ten: "1_621_0_p0", tieu_de: [1, 621, 0], ngoai: () => goi(p0("khung_1_621_0.json")) },
  { ten: "1_603_1_p0", tieu_de: [1, 603, 1], ngoai: () => goi(p0("khung_1_603_1.json")) },
  { ten: "1_537_0_p0", tieu_de: [1, 537, 0], ngoai: async () => JSON.parse(fs.readFileSync(path.join(P0, "khung_1_537_0.json"), "utf8")).du_lieu },
  { ten: "1_2_1_p0", tieu_de: [1, 2, 1], ngoai: async () => ({ eventId: 1000000000007 }) },
  { ten: "1_3000_0", tieu_de: [1, 3000, 0], ngoai: async () => ({ error_code: 0, error_message: "", data: {} }) },
];

// zca-js: Listener với ngữ cảnh tối thiểu; WebSocketServer cục bộ phát từng khung
const ctx = createContext(30, 701);
Object.assign(ctx, {
  uid: UID, imei: "imei-gia", secretKey: "khoa-gia", userAgent: "UA", cookie: new CookieJar(),
  settings: { features: { socket: { retries: {}, ping_interval: 1e9, close_and_retry_codes: [], rotate_error_codes: [] } } },
});
Object.assign(ctx.options, { selfListen: true, logging: false });
const may = new WebSocketServer({ host: "127.0.0.1", port: 0 });
await new Promise((r) => may.once("listening", r));
const ketNoi = new Promise((r) => may.once("connection", r));
const nghe = new Listener(ctx, [`ws://127.0.0.1:${may.address().port}/`]);
const daGhi = [];
const DUOI_KHUNG = ["message", "undo", "reaction", "old_reactions", "old_messages", "typing", "seen_messages",
  "delivered_messages", "upload_attachment", "group_event", "friend_event", "sync_event", "cipher_key", "error"];
const ghi = (loai, duLieu) => daGhi.push({ loai, du_lieu: duLieu === undefined ? null : chuanHoa(JSONbig.stringify(duLieu)) });
for (const loai of DUOI_KHUNG) {
  nghe.on(loai, (...doi) => {
    if (loai === "cipher_key") return ghi(loai, undefined); // khoá không vào fixture so sánh
    if (loai === "error") return ghi(loai, { loi: String(doi[0]?.message ?? doi[0]) });
    if (loai === "old_messages") return ghi(loai, { messages: doi[0], type: doi[1] });
    if (loai === "old_reactions") return ghi(loai, { reactions: doi[0], isGroup: doi[1] });
    return ghi(loai, doi[0]);
  });
}
nghe.start();
const socket = await ketNoi;
const cho = (ms) => new Promise((r) => setTimeout(r, ms));
await cho(100);

fs.mkdirSync(DICH, { recursive: true });
for (const ca of CA) {
  const [v, cmd, sub] = ca.tieu_de;
  const ngoai = await ca.ngoai();
  const b = khung(v, cmd, sub, ngoai);
  daGhi.length = 0;
  socket.send(b, { binary: true });
  await cho(150);
  const tep = { ten: ca.ten, cmd, sub_cmd: sub, khung_b64: b.toString("base64"), khoa: KHOA, uid: UID, mong_doi: [...daGhi] };
  fs.writeFileSync(path.join(DICH, `khung_${ca.ten}.json`), JSON.stringify(tep, null, 1) + "\n");
  console.log(`khung_${ca.ten}.json: ${tep.mong_doi.map((s) => s.loai).join(", ") || "(không sự kiện)"}`);
}
nghe.stop();
may.close();
setTimeout(() => process.exit(0), 50);
