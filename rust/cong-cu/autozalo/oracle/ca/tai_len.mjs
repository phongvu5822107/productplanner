// Plan P3 Task 12: 4 hàm có tệp — changeAccountAvatar, changeGroupAvatar, uploadProductPhoto (ảnh, multipart một khúc),
// uploadAttachment (theo khúc `chunk_size_file`, tệp không phải ảnh chờ `file_done`). Tệp vào AutoZalo dạng
// {ten, mime, base64}; sinh_yeu_cau.mjs đổi sang AttachmentSource {data, filename, metadata} của zca-js.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { FIXTURE } from "../chung.mjs";

const NHOM = "1000000000000000019";
const BAN = "100000000000000094";
const GIO = 1793845800000;
const SO_LON = `"so_lon_thu":7161991069879535952`;
const RONG = `""`;

const doc = (ten) => fs.readFileSync(path.join(FIXTURE, "tep", ten));
const tep = (ten, mime, du = doc(ten)) => ({ ten, mime, base64: du.toString("base64") });
const ANH = tep("anh_2x3.png", "image/png");
const ANH_BYTE = doc("anh_2x3.png").length;
const VAN_BAN = tep("van_ban.txt", "text/plain");
const MD5_VAN_BAN = crypto.createHash("md5").update(doc("van_ban.txt")).digest("hex");
// Khung WebSocket `file_done` mẫu (cmd 601): {fileUrl, fileId}
const FILE_DONE = JSON.parse(fs.readFileSync(path.join(FIXTURE, "khung", "khung_1_601_0_file_done.json"), "utf8"))
  .mong_doi[0].du_lieu;

const anhTaiLen = (id) =>
  `{"normalUrl":"https://f21-zpc.zdn.vn/jpg/${id}.jpg","photoId":"${id}","finished":1,` +
  `"hdUrl":"https://f21-zpc.zdn.vn/jpg/hd/${id}.jpg","thumbUrl":"https://f21-zpc.zdn.vn/jpg/thumb/${id}.jpg",` +
  `"clientFileId":${GIO},"chunkId":1}`;

// uploadAttachment tệp 2.500 byte, khúc 1.000 byte: khúc 1, 2 trả fileId "-1"; khúc 3 trả fileId thật rồi chờ file_done.
const KHUC_NHO = { settings: { features: { sharefile: { chunk_size_file: 1000 } } } };
const khucVanBan = (yc) => {
  const khuc = JSON.parse(yc.tham_so_giai_ma).chunkId;
  return { du_lieu: `{"finished":${khuc === 3 ? 1 : 0},"clientFileId":${GIO},"chunkId":${khuc},` +
    `"fileId":"${khuc === 3 ? FILE_DONE.fileId : "-1"}"${khuc === 3 ? `,${SO_LON}` : ""}}` };
};

export const CA = {
  changeAccountAvatar: [
    { dau_vao: { avatarSource: ANH }, du_lieu: RONG },
  ],
  changeGroupAvatar: [
    { dau_vao: { avatarSource: ANH, groupId: NHOM }, du_lieu: RONG },
  ],
  uploadProductPhoto: [
    // chữ ký ghi đè `file: AttachmentSource` (R3): zca-js nhận payload {file}
    { dau_vao: { file: ANH }, chay: (api, d) => api.uploadProductPhoto({ file: d.file }), du_lieu: anhTaiLen("6300000000000000011") },
  ],
  uploadAttachment: [
    { dau_vao: { sources: ANH, threadId: BAN }, du_lieu: anhTaiLen("6300000000000000012"),
      ket_qua: (ds, parse) => {
        const r = parse(ds[0]);
        return [{ fileType: "image", width: 2, height: 3, totalSize: ANH_BYTE, hdSize: ANH_BYTE, finished: r.finished,
          normalUrl: r.normalUrl, hdUrl: r.hdUrl, thumbUrl: r.thumbUrl, chunkId: r.chunkId, photoId: r.photoId,
          clientFileId: r.clientFileId }];
      } },
    { dau_vao: { sources: [VAN_BAN], threadId: NHOM, type: 1 }, nc: KHUC_NHO, tra_loi: khucVanBan, file_done: FILE_DONE,
      ket_qua: (ds, parse) => [{ fileType: "others", ...parse(ds[2]), ...FILE_DONE, totalSize: 2500,
        fileName: "van_ban.txt", checksum: MD5_VAN_BAN }] },
    // lỗi tham số của zca-js: đuôi bị cấm, quá số tệp, quá dung lượng, thiếu threadId
    { dau_vao: { sources: tep("cai_dat.exe", "application/octet-stream", Buffer.from("MZ")), threadId: BAN } },
    { dau_vao: { sources: [ANH, VAN_BAN], threadId: BAN }, nc: { settings: { features: { sharefile: { max_file: 1 } } } } },
    { dau_vao: { sources: VAN_BAN, threadId: BAN },
      nc: { settings: { features: { sharefile: { max_size_share_file_v3: 0.001 } } } } },
    { dau_vao: { sources: ANH, threadId: "" } },
  ],
};
