// Nhóm B (plan P0–P2 Task 12). Phép biến đổi `ket_qua(cacDuLieu, parse)` chép từ zca-js (getStickers lấy sticker_id,
// getLabels / getUnreadMark / getListBoard parse chuỗi JSON lồng, getStickersDetail gom các lần thành công).
import { UID, mauTho, CHI_TIET_STICKER, BANG_TIN } from "./du_lieu.mjs";

export const CA = {
  getSettings: [{ dau_vao: {}, du_lieu: `{"view_birthday":1,"online_status":true,"seen_status":1,"receive_message":1,` +
    `"accept_stranger_call":3,"add_friend_via_phone":1,"add_friend_via_qr":1,"add_friend_via_group":1,` +
    `"add_friend_via_contact":1,"display_on_recommend_friend":0,"archivedChatStatus":0,"quickMessageStatus":1}` }],
  getStickers: [
    { dau_vao: { keyword: "xin chào" }, du_lieu: mauTho("getStickers.json"),
      ket_qua: (ds, parse) => { const d = parse(ds[0]); return d.sugg_sticker ? d.sugg_sticker.map((x) => x.sticker_id) : []; } },
    { dau_vao: { keyword: "hihi" }, du_lieu: `{"expired_time":43200,"sugg_sticker":null,"sugg_guggy":null,"sugg_gif":null}`,
      ket_qua: (ds, parse) => { const d = parse(ds[0]); return d.sugg_sticker ? d.sugg_sticker.map((x) => x.sticker_id) : []; } },
    // zca-js ném "Missing keyword" trước khi gửi request (plan P3 Task 1)
    { dau_vao: { keyword: "" } },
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
