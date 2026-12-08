// Plan P3 Task 4: 7 hàm đọc nhóm Nhóm & cộng đồng và 4 hàm đọc Bình chọn · Ghi chú · Nhắc hẹn.
import { UID } from "./du_lieu.mjs";

const NHOM = "1000000000000000019";
const BAN = "100000000000000094";
const SO_LON = `"so_lon_thu":7161991069879535952`;
const THANH_VIEN = (uid) => `{"id":"${uid}","dName":"Thành viên <che>","zaloName":"<che>","avatar":"","avatar_25":"",` +
  `"accountStatus":0,"type":0}`;

export const CA = {
  getExtraGroupInfo: [
    { dau_vao: { groupID: NHOM }, du_lieu: `{"groupInfo":{"${NHOM}":{"extraInfo":{"enable_media_store":1}}},${SO_LON}}` },
    { dau_vao: { groupID: [NHOM, "123"] }, du_lieu: `{"groupInfo":{}}` },
    { dau_vao: { groupID: "" } },
  ],
  getGroupBlockedMember: [
    { dau_vao: { payload: {}, groupId: NHOM }, du_lieu: `{"blocked_members":[${THANH_VIEN(BAN)}],"has_more":0,${SO_LON}}` },
    { dau_vao: { payload: { page: 2, count: 10 }, groupId: NHOM }, du_lieu: `{"blocked_members":[],"has_more":0}` },
  ],
  getGroupInviteBoxInfo: [
    {
      dau_vao: { payload: { groupId: NHOM } },
      // topic.params là chuỗi JSON, trong đó extra cũng là chuỗi JSON: zca-js parse cả hai
      du_lieu: `{"groupInfo":{"groupId":"${NHOM}","name":"Nhóm thử nghiệm","topic":{"type":0,"color":-16777216,` +
        `"params":"{\\"title\\":\\"Chủ đề <che>\\",\\"extra\\":\\"{\\\\\\"so\\\\\\":7161991069879535952}\\"}"}},` +
        `"inviterInfo":${THANH_VIEN(BAN)},"grCreatorInfo":${THANH_VIEN(UID)},"expiredTs":"1000000000134",${SO_LON}}`,
      ket_qua: (ds, parse) => {
        const d = parse(ds[0]);
        const topic = d.groupInfo.topic;
        if (typeof topic.params == "string") {
          const p = parse(topic.params);
          if (typeof p.extra == "string") p.extra = parse(p.extra);
          topic.params = p;
        }
        return d;
      },
    },
    { dau_vao: { payload: { groupId: NHOM, mcount: 5, mpage: 2 } },
      du_lieu: `{"groupInfo":{"groupId":"${NHOM}","topic":{"params":{"title":"đã là đối tượng"}}},"inviterInfo":null}` },
  ],
  getGroupInviteBoxList: [
    { dau_vao: {}, du_lieu: `{"invitations":[{"groupInfo":{"groupId":"${NHOM}","name":"Nhóm thử nghiệm"},` +
      `"inviterInfo":${THANH_VIEN(BAN)},"expiredTs":"1000000000135"}],"total":1,"hasMore":false,${SO_LON}}` },
    { dau_vao: { payload: { mpage: 2, page: 1, invPerPage: 5, mcount: 3 } }, du_lieu: `{"invitations":[],"total":0,"hasMore":false}` },
  ],
  getGroupLinkDetail: [
    { dau_vao: { groupId: NHOM }, du_lieu: `{"link":"https://zalo.me/g/<che>","expiration_date":0,"enabled":1,${SO_LON}}` },
  ],
  getGroupLinkInfo: [
    { dau_vao: { payload: { link: "https://zalo.me/g/abcxyz" } }, du_lieu: `{"groupId":"${NHOM}","name":"Nhóm thử nghiệm",` +
      `"desc":"","type":1,"creatorId":"${UID}","avt":"","fullAvt":"","adminIds":[],"currentMems":[${THANH_VIEN(BAN)}],` +
      `"admins":[],"hasMoreMember":0,"subType":0,"totalMember":3,"setting":{"blockName":1},"globalId":"<che>",${SO_LON}}` },
    { dau_vao: { payload: { link: "https://zalo.me/g/abcxyz", memberPage: 2 } }, du_lieu: `{"groupId":"${NHOM}","currentMems":[]}` },
    { dau_vao: { payload: { link: "https://zalo.me/g/hethan" } }, loi: { error_code: 240, error_message: "Link nhóm không còn hiệu lực" } },
  ],
  getPendingGroupMembers: [
    { dau_vao: { groupId: NHOM }, du_lieu: `{"users":[{"uid":"${BAN}","dpn":"Trần Thị Mẫu","avatar":"","user_submit":null}],` +
      `"time":1000000000136,${SO_LON}}` },
  ],
  getListReminder: [
    {
      // data là chuỗi JSON: zca-js JSON.parse một lần nữa
      dau_vao: { options: {}, threadId: BAN },
      du_lieu: `"[{\\"id\\":\\"1000000000000000133\\",\\"type\\":0,\\"color\\":-16777216,\\"emoji\\":\\"⏰\\",` +
        `\\"startTime\\":1000000000137,\\"duration\\":-1,\\"params\\":{\\"title\\":\\"Họp <che>\\"},` +
        `\\"creatorUid\\":\\"${UID}\\",\\"repeat\\":0,\\"so_lon_thu\\":7161991069879535952}]"`,
      ket_qua: (ds, parse) => parse(parse(ds[0])),
    },
    { dau_vao: { options: { page: 2, count: 5 }, threadId: NHOM, type: 1 }, du_lieu: `"[]"`,
      ket_qua: (ds, parse) => parse(parse(ds[0])) },
  ],
  getPollDetail: [
    { dau_vao: { pollId: 1000000122 }, du_lieu: `{"creator":"${UID}","question":"Ăn trưa ở đâu?","options":[{"content":"Cơm",` +
      `"votes":1,"voted":true,"voters":["${UID}"],"option_id":1}],"joined":true,"closed":false,"poll_id":1000000122,` +
      `"allow_multi_choices":false,"allow_add_new_option":true,"is_hide_vote_preview":false,"is_anonymous":false,` +
      `"poll_type":0,"created_time":1000000000138,"updated_time":1000000000138,"expired_time":0,"num_vote":1,${SO_LON}}` },
    { dau_vao: { pollId: 0 } },
  ],
  getReminder: [
    { dau_vao: { reminderId: "1000000000000000133" }, du_lieu: `{"id":"1000000000000000133","type":0,"color":-16777216,` +
      `"emoji":"⏰","startTime":1000000000137,"duration":-1,"params":{"title":"Họp <che>"},"creatorId":"${UID}",` +
      `"editorId":"${UID}","createTime":1000000000139,"editTime":0,"repeat":0,"responseMem":{"rejectMember":0,` +
      `"myResp":0,"acceptMember":1},${SO_LON}}` },
  ],
  getReminderResponses: [
    { dau_vao: { reminderId: "1000000000000000133" }, du_lieu: `{"rejectMember":[],"acceptMember":["${UID}"],${SO_LON}}` },
  ],
};
