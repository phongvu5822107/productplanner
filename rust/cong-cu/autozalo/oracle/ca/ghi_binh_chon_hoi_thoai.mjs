// Plan P3 Task 9: 21 hàm ghi Bình chọn · Ghi chú · Nhắc hẹn (10) và Hội thoại (11) (khoá Ghi công khai / Phá huỷ /
// Riêng tư).
import { UID } from "./du_lieu.mjs";

const NHOM = "1000000000000000019";
const NHOM_2 = "1000000000000000029";
const BAN = "100000000000000094";
const CHU_DE = "8000000000000000011";
const CHU_DE_2 = "8000000000000000012";
const BINH_CHON = 4001;
const GIO = 1793845800000;
const NGAY_MAI = 1793932200000;
const SO_LON = `"so_lon_thu":7161991069879535952`;
const RONG = `""`;

// `result.data.params` là chuỗi JSON thì zca-js parse (createNote, editNote).
const PARSE_PARAMS = (ds, parse) => {
  const d = parse(ds[0]);
  if (typeof d.params === "string") d.params = parse(d.params);
  return d;
};
// `data.data` là chuỗi JSON → {data: <đã parse>, status} (addUnreadMark, removeUnreadMark).
const PARSE_DATA = (ds, parse) => {
  const d = parse(ds[0]);
  return typeof d.data === "string" ? { data: parse(d.data), status: d.status } : d;
};

const ghiChu = (tieuDe, params = JSON.stringify(JSON.stringify({ title: tieuDe }))) =>
  `{"id":"${CHU_DE}","type":0,"color":-16777216,"emoji":"","startTime":-1,"duration":-1,"params":${params},` +
  `"creatorId":"${UID}","editorId":"${UID}","createTime":${GIO},"editTime":${GIO},"repeat":0,${SO_LON}}`;
const luaChon = (id, noiDung, phieu) =>
  `{"content":"${noiDung}","votes":${phieu},"voted":${phieu > 0},"voters":[${phieu > 0 ? `"${UID}"` : ""}],"option_id":${id}}`;
const binhChon = (cauHoi, cacLuaChon, them = "") =>
  `{"creator":"${UID}","question":"${cauHoi}","options":[${cacLuaChon.map((c, i) => luaChon(11 + i, c, 0)).join(",")}],` +
  `"joined":false,"closed":false,"poll_id":${BINH_CHON},"allow_multi_choices":false,"allow_add_new_option":false,` +
  `"is_anonymous":false,"poll_type":0,"created_time":${GIO},"updated_time":${GIO},"expired_time":0,` +
  `"is_hide_vote_preview":false,"num_vote":0${them}}`;
const nhacCaNhan = (tieuDe, lap = 0) =>
  `{"creatorUid":"${UID}","toUid":"${BAN}","emoji":"⏰","color":-16245706,"reminderId":"${CHU_DE}",` +
  `"createTime":${GIO},"repeat":${lap},"startTime":${GIO},"editTime":${GIO},"endTime":-1,` +
  `"params":{"title":"${tieuDe}","setTitle":true},"type":0,${SO_LON}}`;
const nhacNhom = (tieuDe, lap = 0) =>
  `{"editorId":"${UID}","emoji":"📅","color":-16245706,"groupId":"${NHOM}","creatorId":"${UID}","editTime":${GIO},` +
  `"eventType":0,"responseMem":{"rejectMember":0,"myResp":1,"acceptMember":1},"params":{"title":"${tieuDe}"},"type":0,` +
  `"duration":-1,"repeatInfo":null,"repeatData":[],"createTime":${GIO},"repeat":${lap},"startTime":${NGAY_MAI},` +
  `"id":"${CHU_DE_2}"}`;
const NHAN = [
  { id: 1, text: "Khách mới", textKey: "khach_moi", conversations: [`u${BAN}`, `g${NHOM}`], color: "#FF6905", offset: 0,
    emoji: "", createTime: GIO },
  { id: 2, text: "Đã chốt", textKey: "da_chot", conversations: [], color: "#4BC377", offset: 1, emoji: "✅",
    createTime: GIO },
];

export const CA = {
  addPollOptions: [
    { dau_vao: { payload: { pollId: BINH_CHON, options: [{ voted: true, content: "Thứ bảy" }], votedOptionIds: [11] } },
      du_lieu: `{"options":[${luaChon(11, "Thứ sáu", 1)},${luaChon(12, "Thứ bảy", 1)}],${SO_LON}}` },
    { dau_vao: { payload: { pollId: BINH_CHON, options: [{ voted: false, content: "Chủ nhật" }, { voted: false,
      content: "Thứ hai" }], votedOptionIds: [] } }, loi: { error_code: 1104, error_message: "Bình chọn đã khoá" } },
  ],
  createNote: [
    { dau_vao: { options: { title: "Họp lúc 9h" }, groupId: NHOM }, du_lieu: ghiChu("Họp lúc 9h"), ket_qua: PARSE_PARAMS },
    { dau_vao: { options: { title: "Nộp báo cáo", pinAct: true }, groupId: NHOM },
      du_lieu: ghiChu("Nộp báo cáo", `{"title":"Nộp báo cáo","extra":""}`), ket_qua: PARSE_PARAMS },
  ],
  createPoll: [
    { dau_vao: { options: { question: "Đi đâu cuối tuần?", options: ["Biển", "Núi"] }, groupId: NHOM },
      du_lieu: binhChon("Đi đâu cuối tuần?", ["Biển", "Núi"], `,${SO_LON}`) },
    { dau_vao: { options: { question: "Trưa ăn gì?", options: ["Phở", "Bún", "Cơm"], expiredTime: NGAY_MAI,
      allowMultiChoices: true, allowAddNewOption: true, hideVotePreview: true, isAnonymous: true }, groupId: NHOM },
      du_lieu: binhChon("Trưa ăn gì?", ["Phở", "Bún", "Cơm"]) },
  ],
  createReminder: [
    { dau_vao: { options: { title: "Gọi khách" }, threadId: BAN }, du_lieu: nhacCaNhan("Gọi khách") },
    { dau_vao: { options: { title: "Nộp thuế", emoji: "", startTime: NGAY_MAI, repeat: 3 }, threadId: BAN, type: 0 },
      du_lieu: nhacCaNhan("Nộp thuế", 3) },
    { dau_vao: { options: { title: "Họp tuần", emoji: "📅", startTime: NGAY_MAI, repeat: 2 }, threadId: NHOM, type: 1 },
      du_lieu: nhacNhom("Họp tuần", 2) },
  ],
  editNote: [
    { dau_vao: { options: { title: "Họp lúc 10h", topicId: CHU_DE }, groupId: NHOM }, du_lieu: ghiChu("Họp lúc 10h"),
      ket_qua: PARSE_PARAMS },
    { dau_vao: { options: { title: "Ghim lại", topicId: CHU_DE, pinAct: true }, groupId: NHOM },
      du_lieu: ghiChu("Ghim lại", `{"title":"Ghim lại"}`), ket_qua: PARSE_PARAMS },
  ],
  editReminder: [
    { dau_vao: { options: { title: "Gọi khách lúc 3h", topicId: CHU_DE }, threadId: BAN },
      du_lieu: nhacCaNhan("Gọi khách lúc 3h") },
    { dau_vao: { options: { title: "Họp tháng", topicId: CHU_DE_2, emoji: "📌", startTime: NGAY_MAI, repeat: 3 },
      threadId: NHOM, type: 1 }, du_lieu: nhacNhom("Họp tháng", 3) },
  ],
  lockPoll: [
    { dau_vao: { pollId: BINH_CHON }, du_lieu: RONG },
  ],
  sharePoll: [
    { dau_vao: { pollId: BINH_CHON }, du_lieu: RONG },
  ],
  votePoll: [
    { dau_vao: { pollId: BINH_CHON, optionId: 11 }, du_lieu: `{"options":[${luaChon(11, "Biển", 1)},${luaChon(12, "Núi", 0)}]}` },
    { dau_vao: { pollId: BINH_CHON, optionId: [11, 12] },
      du_lieu: `{"options":[${luaChon(11, "Biển", 1)},${luaChon(12, "Núi", 1)}],${SO_LON}}` },
    { dau_vao: { pollId: BINH_CHON, optionId: [] }, du_lieu: `{"options":[${luaChon(11, "Biển", 0)},${luaChon(12, "Núi", 0)}]}` },
  ],
  removeReminder: [
    { dau_vao: { reminderId: CHU_DE, threadId: BAN }, du_lieu: RONG },
    { dau_vao: { reminderId: CHU_DE_2, threadId: NHOM, type: 1 }, du_lieu: `0` },
  ],
  updateAutoDeleteChat: [
    { dau_vao: { ttl: 86400000, threadId: BAN }, du_lieu: RONG },
    { dau_vao: { ttl: 0, threadId: NHOM, type: 1 }, du_lieu: RONG },
  ],
  deleteChat: [
    { dau_vao: { lastMessage: { ownerId: BAN, cliMsgId: "1793845790000", globalMsgId: "7300000000000000011" }, threadId: BAN },
      du_lieu: `{"status":0}` },
    { dau_vao: { lastMessage: { ownerId: UID, cliMsgId: "1793845795000", globalMsgId: "7300000000000000012" }, threadId: NHOM,
      type: 1 }, du_lieu: `{"status":0,${SO_LON}}` },
  ],
  addUnreadMark: [
    { dau_vao: { threadId: BAN }, du_lieu: `{"data":"{\\"updateId\\":7161991069879535952}","status":0}`, ket_qua: PARSE_DATA },
    { dau_vao: { threadId: NHOM, type: 1 }, du_lieu: `{"data":{"updateId":5},"status":0}`, ket_qua: PARSE_DATA },
  ],
  removeUnreadMark: [
    { dau_vao: { threadId: BAN }, du_lieu: `{"data":"{\\"updateId\\":6}","status":0,${SO_LON}}`, ket_qua: PARSE_DATA },
    { dau_vao: { threadId: NHOM, type: 1 }, du_lieu: `{"data":"{\\"updateId\\":7}"}`, ket_qua: PARSE_DATA },
  ],
  resetHiddenConversPin: [
    { dau_vao: {}, du_lieu: RONG },
  ],
  setHiddenConversations: [
    { dau_vao: { hidden: true, threadId: BAN }, du_lieu: RONG },
    { dau_vao: { hidden: false, threadId: [NHOM, NHOM_2], type: 1 }, du_lieu: RONG },
    { dau_vao: { hidden: true, threadId: [] } },
  ],
  setMute: [
    { dau_vao: { threadID: BAN }, du_lieu: RONG },
    { dau_vao: { params: { duration: 3600 }, threadID: NHOM, type: 1 }, du_lieu: RONG },
    // 09:30 giờ Việt Nam → tới 8h sáng mai; 07:00 → tới 8h hôm nay; đúng 08:00 → tới 8h sáng mai.
    { dau_vao: { params: { duration: "until8AM" }, threadID: BAN }, du_lieu: RONG },
    { dau_vao: { params: { duration: "until8AM" }, threadID: NHOM, type: 1 }, gio_ms: 1793836800000, du_lieu: RONG },
    { dau_vao: { params: { duration: "until8AM" }, threadID: BAN }, gio_ms: 1793840400000, du_lieu: RONG },
    { dau_vao: { params: { duration: 14400, action: 3 }, threadID: BAN }, du_lieu: RONG },
  ],
  setPinnedConversations: [
    { dau_vao: { pinned: true, threadId: BAN }, du_lieu: RONG },
    { dau_vao: { pinned: false, threadId: [NHOM, NHOM_2], type: 1 }, du_lieu: RONG },
  ],
  updateArchivedChatList: [
    { dau_vao: { isArchived: true, conversations: { id: BAN, type: 0 } }, du_lieu: `{"needResync":false,"version":${GIO}}` },
    { dau_vao: { isArchived: false, conversations: [{ id: BAN, type: 0 }, { id: NHOM, type: 1 }] },
      du_lieu: `{"needResync":true,"version":${GIO + 1},${SO_LON}}` },
  ],
  updateHiddenConversPin: [
    { dau_vao: { pin: "0510" }, du_lieu: RONG },
    { dau_vao: { pin: "12a4" } },
  ],
  updateLabels: [
    { dau_vao: { payload: { labelData: NHAN, version: 5 } },
      du_lieu: `{"labelData":${JSON.stringify(JSON.stringify(NHAN))},"version":6,"lastUpdateTime":${GIO},${SO_LON}}`,
      ket_qua: (ds, parse) => {
        const d = parse(ds[0]);
        return { labelData: parse(d.labelData), version: d.version, lastUpdateTime: d.lastUpdateTime };
      } },
    { dau_vao: { payload: { labelData: [], version: 4 } }, loi: { error_code: 1501, error_message: "Phiên bản nhãn cũ" } },
  ],
};
