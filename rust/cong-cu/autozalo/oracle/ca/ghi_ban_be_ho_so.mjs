// Plan P3 Task 7: 11 hàm ghi nhóm Bạn bè (khoá Ghi riêng tư / công khai / phá huỷ) và 7 hàm Hồ sơ không có ảnh.
const BAN = "100000000000000094";
const BAN_2 = "1000000000000000103";
const NHOM = "1000000000000000019";
const SO_LON = `"so_lon_thu":7161991069879535952`;
const RONG = `""`;

export const CA = {
  acceptFriendRequest: [
    { dau_vao: { friendId: BAN }, du_lieu: RONG },
  ],
  rejectFriendRequest: [
    { dau_vao: { friendId: BAN }, du_lieu: RONG },
  ],
  sendFriendRequest: [
    { dau_vao: { msg: "Chào bạn, mình là Phong", userId: BAN }, du_lieu: RONG },
    { dau_vao: { msg: "", userId: BAN_2 }, loi: { error_code: 225, error_message: "Đã gửi lời mời trước đó" } },
  ],
  unblockUser: [
    { dau_vao: { userId: BAN }, du_lieu: RONG },
  ],
  undoFriendRequest: [
    { dau_vao: { friendId: BAN }, du_lieu: RONG },
  ],
  blockUser: [
    { dau_vao: { userId: BAN }, du_lieu: RONG },
    { dau_vao: { userId: BAN_2 }, loi: { error_code: 222, error_message: "Không thể chặn người này" } },
  ],
  removeFriend: [
    { dau_vao: { friendId: BAN }, du_lieu: RONG },
  ],
  sendReport: [
    { dau_vao: { options: { reason: 1 }, threadId: BAN }, du_lieu: `{"reportId":"1000000000000000211",${SO_LON}}` },
    { dau_vao: { options: { reason: 0, content: "Gửi tin rác" }, threadId: BAN, type: 0 }, du_lieu: `{"reportId":"2"}` },
    { dau_vao: { options: { reason: 2 }, threadId: NHOM, type: 1 }, du_lieu: RONG },
    { dau_vao: { options: { reason: 0, content: "Lừa đảo" }, threadId: NHOM, type: 1 }, du_lieu: RONG },
  ],
  blockViewFeed: [
    { dau_vao: { isBlockFeed: true, userId: BAN }, du_lieu: RONG },
    { dau_vao: { isBlockFeed: false, userId: BAN }, du_lieu: RONG },
  ],
  changeFriendAlias: [
    { dau_vao: { alias: "Anh Hai", friendId: BAN }, du_lieu: RONG },
  ],
  removeFriendAlias: [
    { dau_vao: { friendId: BAN }, du_lieu: RONG },
  ],
  reuseAvatar: [
    { dau_vao: { photoId: "1000000000000000201" }, du_lieu: RONG },
  ],
  updateActiveStatus: [
    { dau_vao: { active: true }, du_lieu: `{"status":true}` },
    { dau_vao: { active: false }, du_lieu: `{"status":false}` },
  ],
  updateProfile: [
    { dau_vao: { payload: { profile: { name: "Phong", dob: "1990-01-01", gender: 0 } } }, du_lieu: RONG },
    { dau_vao: { payload: { profile: { name: "Phong Vũ", dob: "1990-01-02", gender: 1 },
      biz: { description: "Bán bu lông", cate: 1, address: "Hà Nội", website: "https://zalo.test", email: "a@zalo.test" } } },
      du_lieu: RONG },
  ],
  updateProfileBio: [
    { dau_vao: { status: "Đang bận" }, du_lieu: RONG },
  ],
  deleteAvatar: [
    { dau_vao: { photoId: "1000000000000000201" }, du_lieu: `{"delPhotoIds":["1000000000000000201"],"errMap":{}}` },
    { dau_vao: { photoId: ["1", "2"] }, du_lieu: `{"delPhotoIds":["1"],"errMap":{"2":{"err":1}},${SO_LON}}` },
  ],
  updateLang: [
    { dau_vao: {}, du_lieu: RONG },
    { dau_vao: { language: "EN" }, du_lieu: RONG },
  ],
  updateSettings: [
    { dau_vao: { type: "view_birthday", value: 1 }, du_lieu: RONG },
    { dau_vao: { type: "show_online_status", value: 0 }, du_lieu: RONG },
  ],
};
