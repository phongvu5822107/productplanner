// Plan P3 Task 5: 6 hàm đọc Hồ sơ & tài khoản, 2 hàm đọc Hội thoại, 4 hàm đọc Tin nhắn.
import { zca } from "../chung.mjs";
import { UID } from "./du_lieu.mjs";

const { GroupMessage } = await zca("models/Message.js");
const NHOM = "1000000000000000019";
const BAN = "100000000000000094";
const SO_LON = `"so_lon_thu":7161991069879535952`;
// tin nhóm thô (TGroupMessage): uidFrom "0" là của chính mình; quote.ownerId là số → String(ownerId)
const TIN_NHOM = (msgId, tu, them = "") => `{"actionId":"${msgId}1","msgId":"${msgId}","cliMsgId":"1000000000140",` +
  `"msgType":"webchat","uidFrom":"${tu}","idTo":"${NHOM}","dName":"<che>","ts":"1000000000141","status":1,` +
  `"content":"Chào nhóm <che>","notify":"1","ttl":0,"userId":"0","uin":"0","topOut":"0","topOutTimeOut":"0",` +
  `"topOutImprTimeOut":"0","propertyExt":{"color":0,"size":0,"type":0,"subType":0,"ext":"{}"},"paramsExt":` +
  `{"countUnread":1,"containType":0,"platformType":1},"cmd":521,"st":3,"at":0,"realMsgId":"0"${them}}`;
const BIEN_DOI_TIN = (dsKhoa) => (ds, parse) => {
  let d = parse(ds[0]);
  if (typeof d === "string") d = parse(d);
  return dsKhoa === "cloud"
    ? { ...d, groupMsgs: (d.groupMsgs ?? []).map((m) => new GroupMessage(UID, m)) }
    : (d.groupMsgs.forEach((m, i) => { d.groupMsgs[i] = new GroupMessage(UID, m); }), d);
};

export const CA = {
  decryptGlobalID: [
    { dau_vao: { globalID: "G1<che>" }, du_lieu: `{"G1<che>":"${BAN}",${SO_LON}}` },
    { dau_vao: { globalID: ["G1<che>", "G2<che>"] }, du_lieu: `{"G1<che>":"${BAN}","G2<che>":"${UID}"}` },
    { dau_vao: { globalID: "" } },
  ],
  encryptGlobalID: [
    { dau_vao: { globalID: BAN }, du_lieu: `{"${BAN}":"G1<che>",${SO_LON}}` },
  ],
  getAvatarList: [
    { dau_vao: {}, du_lieu: `{"albumId":"0","nextPhotoId":"0","hasMore":0,"photos":[{"photoId":"1000000000142",` +
      `"thumbnail":"https://zalo.test/<che>","url":"https://zalo.test/<che>","bkUrl":"","formatType":1}],${SO_LON}}` },
    { dau_vao: { count: 10, page: 2 }, du_lieu: `{"albumId":"0","nextPhotoId":"0","hasMore":0,"photos":[]}` },
  ],
  getFullAvatar: [
    { dau_vao: { friendId: BAN }, du_lieu: `{"avatar":"https://zalo.test/<che>",${SO_LON}}` },
  ],
  getListDevice: [
    { dau_vao: {}, du_lieu: `[{"name":"Chrome trên Windows","isOnline":true,"lastActiveTime":1000000000143,` +
      `"deviceType":"web",${SO_LON}}]` },
  ],
  getQR: [
    { dau_vao: { userId: BAN }, du_lieu: `{"${BAN}":"https://zalo.test/<che>"}` },
    { dau_vao: { userId: [BAN, UID] }, du_lieu: `{"${BAN}":"https://zalo.test/<che>","${UID}":"https://zalo.test/<che>",${SO_LON}}` },
  ],
  getAutoDeleteChat: [
    { dau_vao: {}, du_lieu: `{"convers":[{"destId":"${BAN}","isGroup":false,"ttl":86400000,"createdAt":1000000000144}],${SO_LON}}` },
  ],
  getHiddenConversations: [
    { dau_vao: {}, du_lieu: `{"pin":"1234","threads":[{"is_group":0,"thread_id":"${BAN}"}],${SO_LON}}` },
    { dau_vao: {}, loi: { error_code: 102, error_message: "Chưa đặt mã ẩn trò chuyện" } },
  ],
  getCloudMessage: [
    {
      // "g" đầu groupId bị bỏ; chưa có lastMsgId → globalMsgId "0", src 1 (OVERFLOW), URL getrecentv2; data là chuỗi JSON
      dau_vao: { groupId: `g${NHOM}` },
      du_lieu: JSON.stringify(`{"groupMsgs":[${TIN_NHOM("7161991069879535952", "0", `,"quote":{"ownerId":123,"cliMsgId":1,"globalMsgId":2,"cliMsgType":1,"ts":3,"msg":"<che>","attach":"","fromD":"<che>","ttl":0}`)},` +
        `${TIN_NHOM("1000000000000000145", BAN)}],"lastMsgId":"1000000000000000145","isOld":false,"isFiltered":false,${SO_LON}}`),
      ket_qua: BIEN_DOI_TIN("cloud"),
    },
    {
      // có lastMsgId → src 3 (LOADMORE); isOld → getoldv2; isOA → isOA: 1; data là đối tượng, không có groupMsgs
      dau_vao: { groupId: NHOM, lastMsgId: "1000000000000000145", options: { isOld: true, localMsgIds: ["1", "2"], isOA: true } },
      du_lieu: `{"lastMsgId":"1000000000000000145","isOld":true,"isFiltered":true}`,
      ket_qua: BIEN_DOI_TIN("cloud"),
    },
    { dau_vao: { groupId: "" } },
  ],
  getGroupChatHistory: [
    { dau_vao: { groupId: NHOM }, du_lieu: JSON.stringify(`{"more":1,"groupMsgs":[${TIN_NHOM("1000000000000000146", "0")}],${SO_LON}}`),
      ket_qua: BIEN_DOI_TIN("lich_su") },
    { dau_vao: { groupId: NHOM, count: 20 }, du_lieu: `{"more":0,"groupMsgs":[${TIN_NHOM("1000000000000000147", BAN)}]}`,
      ket_qua: BIEN_DOI_TIN("lich_su") },
  ],
  parseLink: [
    { dau_vao: { link: "https://zalo.me" }, du_lieu: `{"data":{"thumb":"https://zalo.test/<che>","title":"Zalo",` +
      `"desc":"<che>","src":"zalo.me","href":"https://zalo.me","media":{"type":0,"count":0,"mediaTitle":"","artist":"",` +
      `"streamUrl":"","stream_icon":""},"stream_icon":""},"error_maps":{},${SO_LON}}` },
  ],
  scanURL: [
    { dau_vao: { url: "https://example.com/a?b=1" }, du_lieu: `{"result":1,"url":"https://example.com/a?b=1",${SO_LON}}` },
  ],
};
