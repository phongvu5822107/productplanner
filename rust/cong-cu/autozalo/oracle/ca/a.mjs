// Nhóm A (plan P0–P2 Task 11): 10 hàm đọc. `dau_vao`: tham số theo tên trong chữ ký zca-js (thiếu khoá = undefined →
// giá trị mặc định của zca-js).
import { UID, DU_LIEU, mauTho } from "./du_lieu.mjs";

export const CA = {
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
};
