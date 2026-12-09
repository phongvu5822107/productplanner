// Plan P3 Task 8: 20 hàm ghi nhóm Nhóm & cộng đồng không có ảnh (khoá Ghi công khai / Phá huỷ).
const NHOM = "1000000000000000019";
const NHOM_2 = "1000000000000000029";
const BAN = "100000000000000094";
const BAN_2 = "1000000000000000103";
const SO_LON = `"so_lon_thu":7161991069879535952`;
const RONG = `""`;

export const CA = {
  addGroupBlockedMember: [
    { dau_vao: { memberId: BAN, groupId: NHOM }, du_lieu: RONG },
    { dau_vao: { memberId: [BAN, BAN_2], groupId: NHOM }, loi: { error_code: 166, error_message: "Không có quyền" } },
  ],
  addGroupDeputy: [
    { dau_vao: { memberId: BAN, groupId: NHOM }, du_lieu: RONG },
    { dau_vao: { memberId: [BAN, BAN_2], groupId: NHOM }, du_lieu: RONG },
  ],
  addUserToGroup: [
    { dau_vao: { memberId: BAN, groupId: NHOM }, du_lieu: `{"errorMembers":[],"error_data":{},${SO_LON}}` },
    { dau_vao: { memberId: [BAN, BAN_2], groupId: NHOM }, du_lieu: `{"errorMembers":["${BAN_2}"],"error_data":{"${BAN_2}":[]}}` },
  ],
  changeGroupName: [
    { dau_vao: { name: "Nhóm bán hàng", groupId: NHOM }, du_lieu: `{"status":1}` },
    { dau_vao: { name: "", groupId: NHOM }, du_lieu: `{"status":1}` },
  ],
  createGroup: [
    { dau_vao: { options: { members: [BAN] } }, du_lieu: `{"groupType":1,"sucessMembers":["${BAN}"],"groupId":"${NHOM_2}",` +
      `"errorMembers":[],"error_data":{},${SO_LON}}` },
    { dau_vao: { options: { name: "Nhóm mới", members: [BAN, BAN_2] } }, du_lieu: `{"groupType":1,"sucessMembers":["${BAN}"],` +
      `"groupId":"${NHOM_2}","errorMembers":["${BAN_2}"],"error_data":{}}` },
    { dau_vao: { options: { members: [] } } },
  ],
  disableGroupLink: [
    { dau_vao: { groupId: NHOM }, du_lieu: RONG },
  ],
  enableGroupLink: [
    { dau_vao: { groupId: NHOM }, du_lieu: `{"link":"https://zalo.me/g/abcxyz","expiration_date":0,"enabled":1}` },
  ],
  inviteUserToGroups: [
    { dau_vao: { userId: BAN, groupId: NHOM }, du_lieu: `{"grid_message_map":{"${NHOM}":{"error_code":0,"error_message":"",` +
      `"data":null}}}` },
    { dau_vao: { userId: BAN, groupId: [NHOM, NHOM_2] }, du_lieu: `{"grid_message_map":{}}` },
  ],
  joinGroupInviteBox: [
    { dau_vao: { groupId: NHOM }, du_lieu: RONG },
  ],
  joinGroupLink: [
    { dau_vao: { link: "https://zalo.me/g/abcxyz" }, du_lieu: RONG },
    { dau_vao: { link: "https://zalo.me/g/cu" }, loi: { error_code: 240, error_message: "Đang chờ duyệt" } },
  ],
  removeGroupBlockedMember: [
    { dau_vao: { memberId: BAN, groupId: NHOM }, du_lieu: RONG },
  ],
  removeGroupDeputy: [
    { dau_vao: { memberId: [BAN, BAN_2], groupId: NHOM }, du_lieu: RONG },
  ],
  reviewPendingMemberRequest: [
    { dau_vao: { payload: { members: BAN, isApprove: true }, groupId: NHOM }, du_lieu: `{"${BAN}":0}` },
    { dau_vao: { payload: { members: [BAN, BAN_2], isApprove: false }, groupId: NHOM }, du_lieu: `{"${BAN}":0,"${BAN_2}":178}` },
  ],
  updateGroupSettings: [
    { dau_vao: { options: {}, groupId: NHOM }, du_lieu: RONG },
    { dau_vao: { options: { blockName: true, signAdminMsg: true, setTopicOnly: false, enableMsgHistory: true, joinAppr: true,
      lockCreatePost: true, lockCreatePoll: false, lockSendMsg: true, lockViewMember: true }, groupId: NHOM }, du_lieu: RONG },
  ],
  changeGroupOwner: [
    { dau_vao: { memberId: BAN, groupId: NHOM }, du_lieu: `{"time":1793845800000}` },
  ],
  deleteGroupInviteBox: [
    { dau_vao: { groupId: NHOM }, du_lieu: `{"delInvitaionIds":["${NHOM}"],"errMap":{}}` },
    { dau_vao: { groupId: [NHOM, NHOM_2], blockFutureInvite: true }, du_lieu: `{"delInvitaionIds":["${NHOM}"],` +
      `"errMap":{"${NHOM_2}":{"err":1}}}` },
  ],
  disperseGroup: [
    { dau_vao: { groupId: NHOM }, du_lieu: RONG },
  ],
  leaveGroup: [
    { dau_vao: { groupId: NHOM }, du_lieu: `{"memberError":[]}` },
    { dau_vao: { groupId: NHOM, silent: true }, du_lieu: `{"memberError":[]}` },
  ],
  removeUserFromGroup: [
    { dau_vao: { memberId: BAN, groupId: NHOM }, du_lieu: `{"errorMembers":[]}` },
    { dau_vao: { memberId: [BAN, BAN_2], groupId: NHOM }, du_lieu: `{"errorMembers":["${BAN_2}"]}` },
  ],
  upgradeGroupToCommunity: [
    { dau_vao: { groupId: NHOM }, du_lieu: RONG },
  ],
};
