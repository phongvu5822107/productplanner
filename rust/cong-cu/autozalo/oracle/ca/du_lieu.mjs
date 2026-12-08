// Dữ liệu dùng chung cho các ca đối chiếu AutoZalo: bản rõ phản hồi Zalo, dựng theo kiểu dữ liệu trong zca-js hoặc
// lấy từ mẫu đã che của P0 (`p0_mau/`). Trường `so_lon_thu` là số > 2^53 để thử giữ chữ số.
import fs from "node:fs";
import path from "node:path";
import { FIXTURE } from "../chung.mjs";

export const UID = "8123456789012345678";
const MAU = path.join(FIXTURE, "p0_mau");
export const mauTho = (tep) => fs.readFileSync(path.join(MAU, tep), "utf8").trim(); // giữ nguyên chữ số

// --- Dữ liệu trả về (dùng chung cho mọi nhóm ca) ----------------------------------------------------------------------------------------------
export const HO_SO = (uid, ten, them = "") => `{"userId":"${uid}","username":"<che>","displayName":"${ten}","zaloName":"${ten}",` +
  `"avatar":"https://zalo.test/<che>","bgavatar":"","cover":"https://zalo.test/<che>","gender":0,"dob":0,"sdob":"",` +
  `"status":"","phoneNumber":"10000000095","isFr":1,"isBlocked":0,"lastActionTime":1000000000096,` +
  `"lastUpdateTime":1000000097,"isActive":1,"key":0,"type":0,"isActivePC":1,"isActiveWeb":1,"isValid":1,` +
  `"userKey":"${uid}","accountStatus":0,"oaInfo":null,"user_mode":0,"globalId":"<che>",` +
  `"bizPkg":{"label":null,"pkgId":0},"createdTs":1000000098,"oa_status":null${them}}`;
export const DU_LIEU = {
  taiKhoan: `{"profile":${HO_SO(UID, "Nguyễn Văn Thử", ',"so_lon_thu":7161991069879535952')}}`,
  haiHoSo: `{"unchanged_profiles":{"7_0":{"userId":"7"}},"phonebook_version":1000000093,"changed_profiles":{` +
    `"${UID}":${HO_SO(UID, "Nguyễn Văn Thử")},"100000000000000094":${HO_SO("100000000000000094", "Trần Thị Mẫu")}}}`,
  banBe: `[${HO_SO("100000000000000094", "Trần Thị Mẫu", ',"so_lon_thu":-7161991069879535952')},` +
    `${HO_SO("1000000000000000103", "Lê Văn Ví Dụ", ',"ty_le":1.5')}]`,
  banBeTrang2: "[]",
  thongTinNhom: `{"removedsGroup":[],"unchangedsGroup":["7"],"gridInfoMap":{"1000000000000000019":{` +
    `"groupId":"1000000000000000019","name":"Nhóm thử nghiệm","desc":"Mô tả <che>","type":1,"creatorId":"${UID}",` +
    `"version":"1000000000020","avt":"https://zalo.test/<che>","fullAvt":"https://zalo.test/<che>","memberIds":[],` +
    `"adminIds":["100000000000000094"],"currentMems":[],"updateMems":[],"admins":[],"hasMoreMember":1,"subType":0,` +
    `"totalMember":3,"maxMember":1000,"setting":{"blockName":1,"signAdminMsg":1,"addMemberOnly":0,"setTopicOnly":1,` +
    `"enableMsgHistory":1,"joinAppr":1,"lockCreatePost":0,"lockCreatePoll":0,"lockSendMsg":0,"lockViewMember":0,` +
    `"bannFeature":0,"dirtyMedia":0,"banDuration":0},"createdTime":1000000000101,"visibility":0,"globalId":"<che>",` +
    `"e2ee":0,"extraInfo":{"enable_media_store":1},"memVerList":["${UID}_0","100000000000000094_0"],` +
    `"pendingApprove":{"time":0,"uids":null},"so_lon_thu":7161991069879535952}}}`,
  thanhVien: `{"profiles":{"${UID}":{"displayName":"Nguyễn Văn Thử","zaloName":"Văn Thử","avatar":"https://zalo.test/<che>",` +
    `"accountStatus":0,"type":0,"lastUpdateTime":1000000097,"globalId":"<che>","id":"${UID}"},"100000000000000094":{` +
    `"displayName":"Trần Thị Mẫu","zaloName":"Mẫu","avatar":"","accountStatus":0,"type":0,"lastUpdateTime":1000000104,` +
    `"globalId":"<che>","id":"100000000000000094"}},"unchangeds_profile":[]}`,
  online: `{"settings":{"show_online_status":true},"lastOnline":1000000102}`,
};

// Nhóm B (Task 12). Phép biến đổi `ket_qua(cacDuLieu, parse)` chép từ zca-js (getStickers lấy sticker_id, getLabels /
// getUnreadMark / getListBoard parse chuỗi JSON lồng, getStickersDetail gom các lần thành công).
export const CHI_TIET_STICKER = (id, cate) => `{"id":${id},"cateId":${cate},"type":7,"text":"","uri":"","fkey":"","status":1,` +
  `"stickerUrl":"https://zalo.test/<che>","stickerSpriteUrl":"https://zalo.test/<che>","stickerWebpUrl":null,` +
  `"totalFrames":24,"duration":2000,"effectId":0,"checksum":"<che>","ext":1,"source":1,"fss":null,"fssInfo":null,` +
  `"version":0,"extInfo":null}`;
export const BANG_TIN = `{"items":[` +
  `{"boardType":1,"data":{"id":"1000000000000000117","type":0,"color":-16777216,"emoji":"","startTime":-1,` +
  `"duration":-1,"params":"{\\"title\\":\\"Ghi chú <che>\\",\\"extra\\":\\"\\"}","creatorId":"${UID}",` +
  `"editorId":"${UID}","createTime":1000000000118,"editTime":1000000000119,"repeat":0}},` +
  `{"boardType":2,"data":{"id":"1000000000000000120","params":"{\\"msgId\\":7161991069879535952,` +
  `\\"client_msg_id\\":\\"1000000000121\\",\\"title\\":\\"<che>\\"}","creatorId":"${UID}"}},` +
  `{"boardType":3,"data":{"poll_id":1000000122,"question":"Ăn trưa ở đâu?","params":"{\\"giu\\":\\"chuỗi\\"}"}},` +
  `{"boardType":1,"data":{"id":"1000000000000000123","params":{"title":"đã là đối tượng"}}}` +
  `],"count":4}`;
