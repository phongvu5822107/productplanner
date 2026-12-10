// Plan P3 Task 13: nhóm Gửi tin (khoá cứng) — sendMessage (chữ, styles, mentions, quote, urgency, ttl, tệp đính kèm:
// ảnh có chú thích, nhiều ảnh, tệp thường chờ file_done, GIF), sendVideo, sendVoice (HEAD lấy content-length).
import fs from "node:fs";
import path from "node:path";
import { FIXTURE } from "../chung.mjs";
import { UID } from "./du_lieu.mjs";

const NHOM = "1000000000000000019";
const BAN = "100000000000000094";
const BAN_2 = "1000000000000000103";
const GIO = 1793845800000;
const SO_LON = `"so_lon_thu":7161991069879535952`;

const doc = (ten) => fs.readFileSync(path.join(FIXTURE, "tep", ten));
const tep = (ten, mime, du = doc(ten)) => ({ ten, mime, base64: du.toString("base64") });
const ANH = tep("anh_2x3.png", "image/png");
const ANH_2 = tep("anh_2.png", "image/png", doc("anh_2x3.png"));
const GIF = tep("anh_dong.gif", "image/gif");
const VAN_BAN = tep("van_ban.txt", "text/plain");
const FILE_DONE = JSON.parse(fs.readFileSync(path.join(FIXTURE, "khung", "khung_1_601_0_file_done.json"), "utf8"))
  .mong_doi[0].du_lieu;

const MSG = (id, them = "") => `{"msgId":${id}${them}}`;
const anhTaiLen = (id) =>
  `{"normalUrl":"https://f21-zpc.zdn.vn/jpg/${id}.jpg","photoId":"${id}","finished":1,` +
  `"hdUrl":"https://f21-zpc.zdn.vn/jpg/hd/${id}.jpg","thumbUrl":"https://f21-zpc.zdn.vn/jpg/thumb/${id}.jpg",` +
  `"clientFileId":${GIO},"chunkId":1}`;

/** Trả lời theo đường dẫn; cùng đường dẫn gọi nhiều lần thì lần lượt lấy phần tử của mảng. */
const theoDuongDan = (bang) => {
  const dem = {};
  return (yc) => {
    const duong = new URL(yc.url).pathname;
    const v = bang[duong];
    if (v == null) return null;
    const i = (dem[duong] = (dem[duong] ?? -1) + 1);
    const tl = Array.isArray(v) ? v[i] : v;
    return typeof tl === "string" ? { du_lieu: tl } : tl;
  };
};
const KQ = (tin, ...tep) => (ds, parse) => ({ message: tin == null ? null : parse(ds[tin]), attachment: tep.map((i) => parse(ds[i])) });

// Tin được trích dẫn (TMessage của sự kiện message)
const TRICH = {
  content: "Tin gốc", msgType: "webchat", propertyExt: { color: 0, size: 0, type: 0, subType: 0, ext: '{"shouldParseLinkOrContact":0}' },
  uidFrom: BAN, msgId: "6866134540766", cliMsgId: "1793845790000", ts: "1793845790000", ttl: 0,
};
const TRICH_ANH = {
  content: { title: "", description: "", href: "https://f21-zpc.zdn.vn/jpg/goc.jpg", thumb: "https://f21-zpc.zdn.vn/jpg/goc_t.jpg",
    childnumber: 0, action: "", params: '{"width":2,"height":3}', type: "" },
  msgType: "chat.photo", propertyExt: null, uidFrom: BAN_2, msgId: "6866134540767", cliMsgId: "1793845791000",
  ts: "1793845791000", ttl: 86400000,
};
const TRICH_VIEC = {
  content: { title: "", description: "", href: "", thumb: "", childnumber: 0, action: "recommened.todo",
    params: '{"item":{"content":"Nộp báo cáo","assignee":[]}}', type: "" },
  msgType: "chat.todo", propertyExt: null, uidFrom: UID, msgId: "6866134540768", cliMsgId: "1793845792000",
  ts: "1793845792000", ttl: 0,
};

const HEAD = (dai) => ({ tho: { status: 200, text: "", headers: dai == null ? {} : { "content-length": String(dai) } } });
const VIDEO = "https://video.zalo.test/v/clip.mp4";
const GIONG = "https://voice.zalo.test/a/loi_nhan.m4a";
const theoUrl = (head, gui) => (yc) => (yc.method === "HEAD" ? head : { du_lieu: gui });

export const CA = {
  sendMessage: [
    // chữ thường
    { dau_vao: { message: "Xin chào", threadId: BAN }, du_lieu: MSG(6866134540801), ket_qua: KQ(0) },
    // nhóm: mentions (có uid -1 = cả nhóm, có mention hỏng bị lọc), styles (có thụt lề), urgency, ttl
    { dau_vao: { message: { msg: "@Bạn A @All xem nhé", mentions: [{ pos: 0, uid: BAN, len: 6 }, { pos: 7, uid: "-1", len: 4 },
      { pos: -1, uid: BAN_2, len: 2 }], styles: [{ start: 0, len: 6, st: "b" }, { start: 12, len: 7, st: "ind_$", indentSize: 2 },
      { start: 12, len: 3, st: "c_db342e" }], urgency: 1, ttl: 3600000 }, threadId: NHOM, type: 1 },
      du_lieu: MSG(6866134540802, `,${SO_LON}`), ket_qua: KQ(0) },
    // nhóm không mention → sendmsg; urgency 2; thụt lề mặc định
    { dau_vao: { message: { msg: "Họp lúc 9h", styles: [{ start: 0, len: 3, st: "ind_$" }], urgency: 2 }, threadId: NHOM,
      type: 1 }, du_lieu: MSG(6866134540803), ket_qua: KQ(0) },
    // mentions ở chat riêng bị bỏ
    { dau_vao: { message: { msg: "@Bạn", mentions: [{ pos: 0, uid: BAN, len: 4 }], urgency: 0 }, threadId: BAN, type: 0 },
      du_lieu: MSG(6866134540804), ket_qua: KQ(0) },
    // trích dẫn: chữ (riêng), ảnh (nhóm, qmsgAttach), việc cần làm (nhóm)
    { dau_vao: { message: { msg: "Trả lời", quote: TRICH, ttl: 0 }, threadId: BAN }, du_lieu: MSG(6866134540805), ket_qua: KQ(0) },
    { dau_vao: { message: { msg: "Ảnh đẹp", quote: TRICH_ANH }, threadId: NHOM, type: 1 }, du_lieu: MSG(6866134540806),
      ket_qua: KQ(0) },
    { dau_vao: { message: { msg: "Xong rồi", quote: TRICH_VIEC, mentions: [{ pos: 0, uid: BAN, len: 4 }] }, threadId: NHOM,
      type: 1 }, du_lieu: MSG(6866134540807), ket_qua: KQ(0) },
    // một ảnh có chú thích (nhóm, mention trong chú thích): tải ảnh rồi gửi ảnh kèm desc
    { dau_vao: { message: { msg: "@Bạn ảnh nè", mentions: [{ pos: 0, uid: BAN, len: 4 }], attachments: ANH, urgency: 2 },
      threadId: NHOM, type: 1 },
      tra_loi: theoDuongDan({ "/api/group/photo_original/upload": anhTaiLen("6300000000000000021"),
        "/api/group/photo_original/send": MSG(6866134540808) }), ket_qua: KQ(null, 1) },
    // chữ + tệp thường (riêng): gửi chữ trước, tải tệp (chờ file_done), gửi tin tệp
    { dau_vao: { message: { msg: "Gửi tài liệu", attachments: [VAN_BAN], ttl: 60000 }, threadId: BAN }, file_done: FILE_DONE,
      tra_loi: theoDuongDan({ "/api/message/sms": MSG(6866134540809),
        "/api/message/asyncfile/upload": `{"finished":1,"clientFileId":${GIO},"chunkId":1,"fileId":"${FILE_DONE.fileId}"}`,
        "/api/message/asyncfile/msg": MSG(6866134540810) }), ket_qua: KQ(0, 2) },
    // hai ảnh không chữ (riêng): bố cục nhóm ảnh
    { dau_vao: { message: { msg: "", attachments: [ANH, ANH_2] }, threadId: BAN },
      tra_loi: theoDuongDan({ "/api/message/photo_original/upload": [anhTaiLen("6300000000000000022"), anhTaiLen("6300000000000000023")],
        "/api/message/photo_original/send": [MSG(6866134540811), MSG(6866134540812)] }), ket_qua: KQ(null, 2, 3) },
    // chữ + GIF (nhóm): gửi chữ trước, upthumb (luôn đường dẫn tin riêng), gửi GIF multipart
    { dau_vao: { message: { msg: "Vui quá", attachments: GIF }, threadId: NHOM, type: 1 },
      tra_loi: theoDuongDan({ "/api/group/sendmsg": MSG(6866134540813),
        "/api/message/upthumb": `{"hdUrl":"https://f21-zpc.zdn.vn/gif/t.jpg","clientFileId":"${GIO}","url":"https://f21-zpc.zdn.vn/gif/t.jpg","fileId":"-1"}`,
        "/api/group/gif": MSG(6866134540814) }), ket_qua: KQ(0, 2) },
    // lỗi lớp trong: Zalo từ chối tin chữ
    { dau_vao: { message: "Chào", threadId: BAN }, loi: { error_code: 114, error_message: "Không gửi được tin cho người này" } },
    // lỗi tham số của zca-js
    { dau_vao: { message: "", threadId: BAN } },
    { dau_vao: { message: "Chào", threadId: "" } },
    { dau_vao: { message: { msg: "", attachments: [] }, threadId: BAN } },
    { dau_vao: { message: { msg: "Hai ảnh", attachments: [ANH, ANH_2] }, threadId: BAN },
      nc: { settings: { features: { sharefile: { max_file: 1 } } } } },
    { dau_vao: { message: { msg: "@A", mentions: [{ pos: 0, uid: BAN, len: 5 }] }, threadId: NHOM, type: 1 } },
    { dau_vao: { message: { msg: "Trả lời", quote: { ...TRICH, content: { title: "x" } } }, threadId: BAN } },
    { dau_vao: { message: { msg: "Trả lời", quote: { ...TRICH, msgType: "group.poll" } }, threadId: NHOM, type: 1 } },
  ],
  sendVideo: [
    { dau_vao: { options: { videoUrl: VIDEO, thumbnailUrl: "https://video.zalo.test/v/clip.jpg" }, threadId: BAN },
      tra_loi: theoUrl(HEAD(5242880), MSG(6866134540821)), ket_qua: (ds, parse) => parse(ds[1]) },
    { dau_vao: { options: { msg: "Clip mới", videoUrl: VIDEO, thumbnailUrl: "https://video.zalo.test/v/clip.jpg", duration: 15000,
      width: 720, height: 1280, ttl: 86400000 }, threadId: NHOM, type: 1 },
      tra_loi: theoUrl(HEAD(1048576), MSG(6866134540822, `,${SO_LON}`)), ket_qua: (ds, parse) => parse(ds[1]) },
    // HEAD không có content-length / không 2xx → fileSize 0
    { dau_vao: { options: { videoUrl: VIDEO, thumbnailUrl: "https://video.zalo.test/v/clip.jpg" }, threadId: BAN },
      tra_loi: theoUrl(HEAD(null), MSG(6866134540823)), ket_qua: (ds, parse) => parse(ds[1]) },
    { dau_vao: { options: { videoUrl: VIDEO, thumbnailUrl: "https://video.zalo.test/v/clip.jpg" }, threadId: NHOM, type: 1 },
      tra_loi: theoUrl({ tho: { status: 404, text: "" } }, MSG(6866134540824)), ket_qua: (ds, parse) => parse(ds[1]) },
    // lỗi lớp trong sau HEAD
    { dau_vao: { options: { videoUrl: VIDEO, thumbnailUrl: "https://video.zalo.test/v/clip.jpg" }, threadId: BAN },
      tra_loi: (yc) => (yc.method === "HEAD" ? HEAD(4096) : { loi: { error_code: 112, error_message: "Video không hợp lệ" } }) },
  ],
  sendVoice: [
    { dau_vao: { options: { voiceUrl: GIONG }, threadId: BAN },
      tra_loi: theoUrl(HEAD(20480), `{"msgId":"6866134540831"}`), ket_qua: (ds, parse) => parse(ds[1]) },
    { dau_vao: { options: { voiceUrl: GIONG, ttl: 3600000 }, threadId: NHOM, type: 1 },
      tra_loi: theoUrl(HEAD(null), `{"msgId":"6866134540832",${SO_LON}}`), ket_qua: (ds, parse) => parse(ds[1]) },
  ],
};
