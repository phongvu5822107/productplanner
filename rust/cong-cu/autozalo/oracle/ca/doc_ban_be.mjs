// Plan P3 Task 3: 14 hàm đọc nhóm Bạn bè & liên hệ. Dữ liệu trả về dựng theo kiểu trả về trong `src/apis/<hàm>.ts`.
import { UID, HO_SO } from "./du_lieu.mjs";

const BAN = "100000000000000094";
const BAN_2 = "1000000000000000103";
const NGUOI = (uid, ten) => `{"avatar":"https://zalo.test/<che>","cover":"https://zalo.test/<che>","status":"",` +
  `"gender":0,"dob":0,"sdob":"","globalId":"<che>","bizPkg":{"pkgId":0},"uid":"${uid}","zalo_name":"${ten}",` +
  `"display_name":"${ten}","so_lon_thu":7161991069879535952}`;

export const CA = {
  findUser: [
    // số bắt đầu bằng 0 đổi thành 84… khi language = "vi"
    { dau_vao: { phoneNumber: "0901234567" }, du_lieu: NGUOI(BAN, "Trần Thị Mẫu") },
    { dau_vao: { phoneNumber: "84901234567", avatarSize: 120 }, du_lieu: NGUOI(BAN, "Trần Thị Mẫu") },
    { dau_vao: { phoneNumber: "0909999999" }, loi: { error_code: 216, error_message: "Không tìm thấy người dùng" } },
    { dau_vao: { phoneNumber: "" } },
  ],
  findUserByUsername: [
    { dau_vao: { username: "tranthimau" }, du_lieu: NGUOI(BAN, "Trần Thị Mẫu") },
    { dau_vao: { username: "tranthimau", avatarSize: 120 }, du_lieu: NGUOI(BAN, "Trần Thị Mẫu") },
  ],
  getAliasList: [
    { dau_vao: {}, du_lieu: `{"items":[{"userId":"${BAN}","alias":"Mẫu cơ quan"}],"updateTime":"1000000000130",` +
      `"so_lon_thu":7161991069879535952}` },
    { dau_vao: { count: 20, page: 2 }, du_lieu: `{"items":[],"updateTime":"1000000000130"}` },
  ],
  getAvatarUrlProfile: [
    { dau_vao: { friendIds: BAN }, du_lieu: `{"${BAN}":{"avatar":"https://zalo.test/<che>"}}` },
    { dau_vao: { friendIds: [BAN, BAN_2], avatarSize: 120 },
      du_lieu: `{"${BAN}":{"avatar":"https://zalo.test/<che>"},"${BAN_2}":{"avatar":""}}` },
  ],
  getCloseFriends: [
    { dau_vao: {}, du_lieu: `[{"uid":"${BAN}","displayName":"Trần Thị Mẫu","so_lon_thu":7161991069879535952}]` },
  ],
  getExtraFriendInfo: [
    { dau_vao: { friendID: BAN }, du_lieu: `{"${BAN}":{"birthday":{"dob":0,"sdob":""},"so_lon_thu":7161991069879535952}}` },
    { dau_vao: { friendID: [BAN, BAN_2] }, du_lieu: `{"${BAN}":{},"${BAN_2}":{}}` },
    { dau_vao: { friendID: "" } },
  ],
  getFriendBoardList: [
    { dau_vao: { conversationId: BAN }, du_lieu: `{"data":["{\\"id\\":1}"],"version":1000000000131,` +
      `"so_lon_thu":7161991069879535952}` },
  ],
  getFriendOnlines: [
    {
      dau_vao: {},
      // status là chuỗi JSON: lấy `status` bên trong nếu là chuỗi; còn lại giữ nguyên (như zca-js)
      du_lieu: `{"predefine":["Đang bận"],"ownerStatus":"","onlines":[` +
        `{"userId":"${BAN}","status":"{\\"status\\":\\"Đang bận\\"}"},` +
        `{"userId":"${BAN_2}","status":"{\\"khac\\":1}"},` +
        `{"userId":"7","status":"\\"chuoi\\""},` +
        `{"userId":"8","status":5,"so_lon_thu":7161991069879535952}]}`,
      ket_qua: (ds, parse) => {
        const d = parse(ds[0]);
        if (Array.isArray(d.onlines)) {
          for (const o of d.onlines) {
            if (typeof o.status === "string") {
              const p = JSON.parse(o.status);
              if (p && typeof p.status === "string") o.status = p.status;
            }
          }
        }
        return d;
      },
    },
  ],
  getFriendRecommendations: [
    { dau_vao: {}, du_lieu: `{"expiredDuration":86400,"collapseMsgListConfig":{},"recommItems":[{"recommItemType":1,` +
      `"dataInfo":${HO_SO(BAN, "Trần Thị Mẫu")}}],"so_lon_thu":7161991069879535952}` },
  ],
  getFriendRequestStatus: [
    { dau_vao: { friendId: BAN }, du_lieu: `{"addFriendPrivacy":1,"isSeenFriendReq":false,"is_friend":0,` +
      `"is_requested":1,"is_requesting":0,"so_lon_thu":7161991069879535952}` },
  ],
  getMiniProfiles: [
    { dau_vao: { userId: BAN }, du_lieu: `{"profiles":{"${BAN}":{"displayName":"Trần Thị Mẫu","avatar":""}},` +
      `"so_lon_thu":7161991069879535952}` },
    { dau_vao: { userId: [BAN, UID], avatarSize: 240 }, du_lieu: `{"profiles":{}}` },
    { dau_vao: { userId: "" } },
  ],
  getMultiUsersByPhones: [
    { dau_vao: { phoneNumbers: "0901234567" }, du_lieu: `{"84901234567":${NGUOI(BAN, "Trần Thị Mẫu")}}` },
    { dau_vao: { phoneNumbers: ["0901234567", "84912345678"], avatarSize: 120 }, du_lieu: `{}` },
    { dau_vao: { phoneNumbers: "" } },
  ],
  getRelatedFriendGroup: [
    { dau_vao: { friendId: BAN }, du_lieu: `{"groupRelateds":{"${BAN}":["1000000000000000019"]},` +
      `"so_lon_thu":7161991069879535952}` },
    { dau_vao: { friendId: [BAN, BAN_2] }, du_lieu: `{"groupRelateds":{}}` },
  ],
  getSentFriendRequest: [
    { dau_vao: {}, du_lieu: `{"${BAN}":{"userId":"${BAN}","zaloName":"Mẫu","displayName":"Trần Thị Mẫu",` +
      `"avatar":"","globalId":"<che>","bizPkg":{"pkgId":0},"fReqInfo":{"message":"Chào bạn","src":1,"time":1000000132},` +
      `"so_lon_thu":7161991069879535952}}` },
  ],
};
