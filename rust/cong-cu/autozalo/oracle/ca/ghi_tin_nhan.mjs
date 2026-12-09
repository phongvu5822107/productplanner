// Plan P3 Task 11: 11 hàm ghi Tin nhắn không có tệp — addReaction, sendDeliveredEvent, sendSeenEvent, sendTypingEvent,
// deleteMessage, undo; nhóm Gửi tin (khoá cứng): sendSticker, sendCard, sendLink, sendBankCard, forwardMessage.
import { UID } from "./du_lieu.mjs";

const GIO = 1793845800000;
const SO_LON = `"so_lon_thu":7161991069879535952`;
const RONG = `""`;
const BAN = "100000000000000094";
const BAN_2 = "1000000000000000103";
const NHOM = "1000000000000000019";
const NHOM_2 = "1000000000000000029";
const TIN = "6866134540766";
const TIN_CLI = "1793845790000";
const LINK = "https://zalo.me/blog";

// Tin như sự kiện `message` (TMessage): đủ các trường sendSeenEvent/sendDeliveredEvent đọc.
const tin = (msgId, uidFrom, idTo, them = {}) => ({
  msgId, cliMsgId: String(Number(msgId) - 5086288750766), uidFrom, idTo, msgType: "webchat", st: 3, at: 0, cmd: 501,
  ts: "1793845790000", ...them,
});
const tinNhieu = (n) => Array.from({ length: n }, (_, i) => tin(String(6866134540800 + i), BAN, UID));

// Hai bước (getQR hay parseLink trước, rồi gửi): trả lời theo đường dẫn; kết quả là phản hồi của bước gửi.
const theoDuongDan = (bang) => (yc) => {
  const duong = new URL(yc.url).pathname;
  return bang[duong] == null ? null : { du_lieu: bang[duong] };
};
const KET_QUA_BUOC_2 = (ds, parse) => parse(ds[1]);
const QR = `{"${BAN_2}":"https://qr.zalo.me/${BAN_2}.png"}`;
const LINK_DAY_DU = `{"data":{"thumb":"https://zalo.me/thumb.jpg","title":"Blog Zalo","desc":"Tin tức","src":"zalo.me",` +
  `"href":"${LINK}","media":{"type":0,"count":0,"mediaTitle":"","artist":"","streamUrl":"","stream_icon":""},` +
  `"stream_icon":""},"error_maps":{}}`;
const MSG_ID = (id) => `{"msgId":"${id}",${SO_LON}}`;

export const CA = {
  addReaction: [
    { dau_vao: { icon: "/-heart", dest: { data: { msgId: TIN, cliMsgId: TIN_CLI }, threadId: BAN, type: 0 } },
      du_lieu: `{"msgIds":"[${TIN}]"}`,
      ket_qua: (ds, parse) => ({ msgIds: parse(parse(ds[0]).msgIds) }) },
    { dau_vao: { icon: { rType: 5, source: 6, icon: "/-heart" }, dest: { data: { msgId: TIN, cliMsgId: TIN_CLI },
      threadId: NHOM, type: 1 } }, du_lieu: `{"msgIds":[${TIN}],${SO_LON}}` },
    { dau_vao: { icon: ":>", dest: { data: { msgId: TIN, cliMsgId: TIN_CLI }, threadId: NHOM, type: 1 } },
      du_lieu: `{"msgIds":[${TIN}]}` },
    // icon lạ và icon rỗng (Reactions.NONE): rType -1
    { dau_vao: { icon: "/-xyz", dest: { data: { msgId: TIN, cliMsgId: TIN_CLI }, threadId: BAN, type: 0 } },
      du_lieu: `{"msgIds":[${TIN}]}` },
    { dau_vao: { icon: "", dest: { data: { msgId: TIN, cliMsgId: TIN_CLI }, threadId: BAN, type: 0 } },
      du_lieu: `{"msgIds":[${TIN}]}` },
    // id lớn hơn 2^53: zca-js parseInt làm tròn như số JS
    { dau_vao: { icon: "/-strong", dest: { data: { msgId: "7300000000000000011", cliMsgId: " 1793845790000abc" },
      threadId: BAN, type: 0 } }, du_lieu: `{"msgIds":[7300000000000000011]}` },
    { dau_vao: { icon: "/-heart", dest: { data: { msgId: TIN, cliMsgId: TIN_CLI }, threadId: BAN } } },
    { dau_vao: { icon: { source: 6, icon: "/-heart" }, dest: { data: { msgId: TIN, cliMsgId: TIN_CLI }, threadId: BAN,
      type: 0 } } },
  ],
  sendDeliveredEvent: [
    { dau_vao: { isSeen: false, messages: tin(TIN, BAN, UID) }, du_lieu: RONG },
    { dau_vao: { isSeen: true, messages: [tin(TIN, BAN, UID), tin("6866134540767", BAN_2, UID)], type: 0 },
      du_lieu: `{"status":0}` },
    { dau_vao: { isSeen: true, messages: [tin(TIN, BAN, NHOM), tin("6866134540767", BAN_2, NHOM, { st: 0, at: null,
      cmd: "", ts: "chưa rõ" }), tin("6866134540768", UID, NHOM, { st: false, ts: 1793845799000 })], type: 1 },
      du_lieu: `{"status":0,${SO_LON}}` },
    { dau_vao: { isSeen: false, messages: [tin(TIN, BAN, NHOM), tin("6866134540767", BAN_2, NHOM_2)], type: 1 } },
    { dau_vao: { isSeen: false, messages: [] } },
    { dau_vao: { isSeen: false, messages: tinNhieu(51) } },
  ],
  sendSeenEvent: [
    { dau_vao: { messages: tin(TIN, BAN, UID) }, du_lieu: `{"status":0}` },
    { dau_vao: { messages: [tin(TIN, BAN, NHOM), tin("6866134540767", BAN_2, NHOM, { ts: "  42px" })], type: 1 },
      du_lieu: `{"status":0,${SO_LON}}` },
    { dau_vao: { messages: [tin(TIN, BAN, UID), tin("6866134540767", BAN_2, UID)] } },
    { dau_vao: { messages: [], type: 1 } },
  ],
  sendTypingEvent: [
    { dau_vao: { threadId: BAN }, du_lieu: `{"status":0}` },
    { dau_vao: { threadId: NHOM, type: 1 }, du_lieu: `{"status":0}` },
    { dau_vao: { threadId: BAN, type: 0, destType: 5 }, du_lieu: `{"status":0,${SO_LON}}` },
    { dau_vao: { threadId: "" } },
  ],
  deleteMessage: [
    { dau_vao: { dest: { data: { cliMsgId: TIN_CLI, msgId: TIN, uidFrom: BAN }, threadId: NHOM, type: 1 } },
      du_lieu: `{"status":0}` },
    { dau_vao: { dest: { data: { cliMsgId: TIN_CLI, msgId: TIN, uidFrom: BAN }, threadId: BAN }, onlyMe: true },
      du_lieu: `{"status":0}` },
    { dau_vao: { dest: { data: { cliMsgId: TIN_CLI, msgId: TIN, uidFrom: UID }, threadId: NHOM, type: 1 },
      onlyMe: true }, du_lieu: `{"status":0,${SO_LON}}` },
    { dau_vao: { dest: { data: { cliMsgId: TIN_CLI, msgId: TIN, uidFrom: UID }, threadId: NHOM, type: 1 } } },
    { dau_vao: { dest: { data: { cliMsgId: TIN_CLI, msgId: TIN, uidFrom: BAN }, threadId: BAN, type: 0 },
      onlyMe: false } },
  ],
  undo: [
    { dau_vao: { payload: { msgId: TIN, cliMsgId: TIN_CLI }, threadId: BAN }, du_lieu: `{"status":0}` },
    { dau_vao: { payload: { msgId: 6866134540767, cliMsgId: 1793845795000 }, threadId: NHOM, type: 1 },
      du_lieu: `{"status":0,${SO_LON}}` },
    { dau_vao: { payload: { msgId: TIN, cliMsgId: TIN_CLI }, threadId: BAN, type: 0 },
      loi: { error_code: 121, error_message: "Quá thời gian thu hồi tin" } },
  ],
  sendSticker: [
    { dau_vao: { sticker: { id: 23339, cateId: 10425, type: 7 }, threadId: BAN }, du_lieu: `{"msgId":6866134540771}` },
    { dau_vao: { sticker: { id: 23340, cateId: 0, type: 7 }, threadId: NHOM, type: 1 },
      du_lieu: `{"msgId":6866134540772,${SO_LON}}` },
    { dau_vao: { sticker: { id: 23339, type: 7 }, threadId: BAN } },
    { dau_vao: { sticker: { id: 0, cateId: 10425, type: 7 }, threadId: BAN } },
  ],
  sendCard: [
    { dau_vao: { options: { userId: BAN_2 }, threadId: BAN },
      tra_loi: theoDuongDan({ "/api/friend/mget-qr": QR, "/api/message/forward": `{"msgId":6866134540773}` }),
      ket_qua: KET_QUA_BUOC_2 },
    { dau_vao: { options: { userId: BAN_2, phoneNumber: "0901234567", ttl: 86400000 }, threadId: NHOM, type: 1 },
      tra_loi: theoDuongDan({ "/api/friend/mget-qr": QR, "/api/group/forward": `{"msgId":6866134540774,${SO_LON}}` }),
      ket_qua: KET_QUA_BUOC_2 },
    // getQR không có mã của userId: zca-js bỏ qrCodeUrl
    { dau_vao: { options: { userId: BAN, phoneNumber: "" }, threadId: BAN },
      tra_loi: theoDuongDan({ "/api/friend/mget-qr": `{}`, "/api/message/forward": `{"msgId":6866134540775}` }),
      ket_qua: KET_QUA_BUOC_2 },
  ],
  sendLink: [
    { dau_vao: { options: { link: LINK }, threadId: BAN },
      tra_loi: theoDuongDan({ "/api/message/parselink": LINK_DAY_DU, "/api/message/link": MSG_ID("6866134540776") }),
      ket_qua: KET_QUA_BUOC_2 },
    { dau_vao: { options: { msg: "Xem bài này", link: LINK, ttl: 3600000 }, threadId: NHOM, type: 1 },
      tra_loi: theoDuongDan({ "/api/message/parselink": LINK_DAY_DU, "/api/group/sendlink": MSG_ID("6866134540777") }),
      ket_qua: KET_QUA_BUOC_2 },
    { dau_vao: { options: { msg: `Đọc ${LINK} nhé`, link: LINK }, threadId: BAN },
      tra_loi: theoDuongDan({ "/api/message/parselink": LINK_DAY_DU, "/api/message/link": MSG_ID("6866134540778") }),
      ket_qua: KET_QUA_BUOC_2 },
    // xem trước thiếu ảnh và media: zca-js bỏ các khoá đó; msg chỉ có dấu cách → dùng link
    { dau_vao: { options: { msg: "   ", link: LINK }, threadId: BAN },
      tra_loi: theoDuongDan({ "/api/message/parselink": `{"data":{"title":"Zalo","href":"${LINK}"},"error_maps":{}}`,
        "/api/message/link": MSG_ID("6866134540779") }),
      ket_qua: KET_QUA_BUOC_2 },
  ],
  sendBankCard: [
    { dau_vao: { payload: { binBank: 970436, numAccBank: "0011004567890", nameAccBank: "nguyễn văn đức" }, threadId: BAN },
      du_lieu: RONG },
    { dau_vao: { payload: { binBank: 970416, numAccBank: "1234567" }, threadId: NHOM, type: 1 }, du_lieu: RONG },
    { dau_vao: { payload: { binBank: 970416, numAccBank: "1234567", nameAccBank: "" }, threadId: BAN }, du_lieu: RONG },
  ],
  forwardMessage: [
    { dau_vao: { payload: { message: "Chuyển tiếp nè" }, threadIds: [BAN, BAN_2] },
      du_lieu: `{"success":[{"clientId":"${GIO}","msgId":"6866134540780"},{"clientId":"${GIO}","msgId":"6866134540781"}],` +
        `"fail":[]}` },
    { dau_vao: { payload: { message: "Tin gốc", ttl: 3600000, reference: { id: TIN, ts: 1793845790000, logSrcType: 1,
      fwLvl: 1 } }, threadIds: [NHOM], type: 1 },
      du_lieu: `{"success":[],"fail":[{"clientId":"${GIO}","error_code":"112"}],${SO_LON}}` },
    { dau_vao: { payload: { message: "" }, threadIds: [BAN] } },
    { dau_vao: { payload: { message: "Chào" }, threadIds: [] } },
  ],
};
