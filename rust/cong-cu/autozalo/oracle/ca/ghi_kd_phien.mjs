// Plan P3 Task 10: 16 hàm ghi Kinh doanh không có ảnh và 4 hàm Phiên & nâng cao: lostFocus, keepAlive (kết quả không
// mã hoá), custom ("gọi thô", R1), logout (3 bước qua tab, R2; phản hồi thô).
import { UID } from "./du_lieu.mjs";

const GIO = 1793845800000;
const NGAY = 86400000;
const SO_LON = `"so_lon_thu":7161991069879535952`;
const RONG = `""`;
const BAN = "100000000000000094";
const BAN_2 = "1000000000000000103";
const DANH_MUC = "6100000000000000011";
const SAN_PHAM = "6200000000000000011";
const SAN_PHAM_2 = "6200000000000000012";
const ANH = "https://f20-zpc.zdn.vn/jpg/catalog/sp1.jpg";
const ANH_2 = "https://f20-zpc.zdn.vn/jpg/catalog/sp2.jpg";

const traLoiTuDong = (id, noiDung, phamVi, uids, them = "") =>
  `{"item":{"id":${id},"weight":0,"enable":true,"modifiedTime":${GIO},"startTime":${GIO},"endTime":${GIO + NGAY},` +
  `"content":"${noiDung}","scope":${phamVi},"uids":${uids},"ownerId":${UID},"recurrence":["RRULE:FREQ=DAILY;"],` +
  `"createdTime":${GIO}},"version":${GIO}${them}}`;
const taiKhoan = (bin, so, ten) =>
  `{"id":"5100000000000000051","bin":${bin},"default":false,"bank_number":"${so}","holder_name":"${ten}",` +
  `"created_at":${GIO},"updated_at":${GIO},"account_id":51,${SO_LON}}`;
const danhMuc = (ten) =>
  `{"item":{"id":"${DANH_MUC}","name":"${ten}","version":3,"ownerId":"${UID}","isDefault":false,` +
  `"path":"catalog/${DANH_MUC}","catalogPhoto":null,"totalProduct":0,"created_time":${GIO}},` +
  `"version_ls_catalog":${GIO},"version_catalog":${GIO}}`;
const sanPham = (ten, gia, moTa, anh, taoLuc = GIO) =>
  `{"item":{"price":"${gia}","description":"${moTa}","path":"product/${SAN_PHAM}","product_id":"${SAN_PHAM}",` +
  `"product_name":"${ten}","currency_unit":"₫","product_photos":${JSON.stringify(anh)},"create_time":${taoLuc},` +
  `"catalog_id":"${DANH_MUC}","owner_id":"${UID}"},"version_ls_catalog":${GIO},"version_catalog":${GIO},${SO_LON}}`;
const tinNhanh = (id, tuKhoa, tieuDe) =>
  `{"item":{"id":${id},"keyword":"${tuKhoa}","type":0,"createdTime":${GIO},"lastModified":${GIO},` +
  `"message":{"title":"${tieuDe}","params":""},"media":null},"version":${GIO}}`;

// `custom` (R1) là "gọi thô": URL = service map[service][0] + path; params (nếu có) mã hoá như mọi hàm, GET thì vào
// URL, POST thì vào body; kết quả giải mã.
const goiTho = (api, d) => {
  if (!api.goiTho) {
    api.custom("goiTho", async ({ utils, props }) => {
      const url = utils.makeURL(`${api.zpwServiceMap[props.service][0]}${props.path}`);
      const method = props.method ?? "GET";
      const ma = props.params === undefined ? null : utils.encodeAES(JSON.stringify(props.params));
      const res =
        method === "GET"
          ? await utils.request(ma == null ? url : utils.makeURL(url, { params: ma }), { method: "GET" })
          : await utils.request(url, { method: "POST", body: ma == null ? undefined : new URLSearchParams({ params: ma }) });
      return utils.resolve(res);
    });
  }
  return api.goiTho(d);
};

// logout (R2): phản hồi thô của id.zalo.me (JSON mã đăng xuất, trang HTML có listSetSidUrls) và các trang setsid.
const MA_DANG_XUAT = { tho: { text: `{"error_code":0,"error_message":"Successful.","data":{"token":"tk-dang-xuat-1"}}` } };
const SETSID = ["https://id.zalo.me/account/setsid?ssid=a1", "https://oa.zalo.me/setsid?ssid=a1"];
const TRANG_DANG_XUAT = (dsUrl) => ({
  tho: {
    text: `<!DOCTYPE html><html><head><title>Zalo</title></head><body><script>window.__cfg = {next: "https://chat.zalo.me/", ` +
      `${dsUrl == null ? "" : `listSetSidUrls: ${JSON.stringify(dsUrl)}, `}delay: 0};</script></body></html>`,
  },
});
const traLoiDangXuat = (buoc1, buoc2) => (yc) =>
  yc.url === "https://id.zalo.me/jr/logout-token" ? buoc1
    : yc.url === "https://id.zalo.me/account/logout" ? buoc2
      : SETSID.includes(yc.url) ? { tho: { text: "<html></html>" } } : null;

export const CA = {
  createAutoReply: [
    { dau_vao: { payload: { content: "Đang bận, sẽ trả lời sau", isEnable: true, startTime: GIO, endTime: GIO + NGAY,
      scope: 0 } }, du_lieu: traLoiTuDong(7, "Đang bận, sẽ trả lời sau", 0, "null", `,${SO_LON}`) },
    { dau_vao: { payload: { content: "Chào bạn", isEnable: false, startTime: GIO, endTime: GIO + NGAY, scope: 2,
      uids: BAN } }, du_lieu: traLoiTuDong(8, "Chào bạn", 2, `["${BAN}"]`) },
    { dau_vao: { payload: { content: "Nghỉ lễ", isEnable: true, startTime: GIO, endTime: GIO + NGAY, scope: 3,
      uids: [BAN, BAN_2] } }, du_lieu: traLoiTuDong(9, "Nghỉ lễ", 3, `["${BAN}","${BAN_2}"]`) },
  ],
  updateAutoReply: [
    { dau_vao: { payload: { id: 7, content: "Đang họp", isEnable: true, startTime: GIO, endTime: GIO + NGAY, scope: 1,
      uids: [BAN] } }, du_lieu: traLoiTuDong(7, "Đang họp", 1, "null") },
    { dau_vao: { payload: { id: 8, content: "Chào bạn mới", isEnable: false, startTime: GIO, endTime: GIO + NGAY,
      scope: 2, uids: [BAN_2] } }, du_lieu: traLoiTuDong(8, "Chào bạn mới", 2, `["${BAN_2}"]`) },
  ],
  deleteAutoReply: [
    { dau_vao: { id: 7 }, du_lieu: `{"item":7,"version":${GIO}}` },
  ],
  createBankAccount: [
    { dau_vao: { payload: { binBank: 970436, numAccBank: "0011004567890", nameAccBank: "Nguyễn Văn Đức" } },
      du_lieu: taiKhoan(970436, "0011004567890", "NGUYEN VAN DUC") },
    // tên sau khi bỏ dấu ngắn hơn 5 ký tự: zca-js bỏ hẳn holder_name
    { dau_vao: { payload: { binBank: 970416, numAccBank: "1234567", nameAccBank: "Lê Ý" } },
      loi: { error_code: 1702, error_message: "Thiếu tên chủ tài khoản" } },
  ],
  updateBankAccount: [
    { dau_vao: { payload: { accountId: 51, binBank: 970436, numAccBank: "0011004567890",
      nameAccBank: "trần thị  ánh-tuyết!!" } }, du_lieu: taiKhoan(970436, "0011004567890", "TRAN THI ANH TUYET") },
  ],
  deleteBankAccount: [
    { dau_vao: { payload: { accountId: 51, isDefault: false } },
      du_lieu: `{"hasMore":false,"total":1,"myBanks":[${taiKhoan(970405, "0987654321", "NGUYEN VAN DUC")}]}` },
  ],
  createCatalog: [
    { dau_vao: { catalogName: "Hàng mới về" }, du_lieu: danhMuc("Hàng mới về") },
    { dau_vao: { catalogName: "Hàng mới về" }, loi: { error_code: 1001, error_message: "Tên danh mục đã tồn tại" } },
  ],
  updateCatalog: [
    { dau_vao: { payload: { catalogId: DANH_MUC, catalogName: "Hàng giảm giá" } }, du_lieu: danhMuc("Hàng giảm giá") },
  ],
  deleteCatalog: [
    { dau_vao: { catalogId: DANH_MUC }, du_lieu: RONG },
  ],
  registerCatalog: [
    { dau_vao: { enable: true }, du_lieu: RONG },
    { dau_vao: { enable: false }, du_lieu: RONG },
  ],
  createProductCatalog: [
    { dau_vao: { payload: { catalogId: DANH_MUC, productName: "Áo thun", price: "150000", description: "Cotton 100%",
      product_photos: [ANH] } }, du_lieu: sanPham("Áo thun", "150000", "Cotton 100%", [ANH]) },
    { dau_vao: { payload: { catalogId: DANH_MUC, productName: "Mũ", price: "50000", description: "", files: [] } },
      du_lieu: sanPham("Mũ", "50000", "", []) },
    { dau_vao: { payload: { catalogId: DANH_MUC, productName: "Giày", price: "900000", description: "Da",
      product_photos: [ANH, ANH_2, ANH, ANH_2, ANH, ANH_2] } } },
  ],
  updateProductCatalog: [
    { dau_vao: { payload: { catalogId: DANH_MUC, productId: SAN_PHAM, productName: "Áo thun cổ tròn", price: "140000",
      description: "Cotton 100%, giặt máy", createTime: GIO - NGAY, product_photos: [ANH, ANH_2] } },
      du_lieu: sanPham("Áo thun cổ tròn", "140000", "Cotton 100%, giặt máy", [ANH, ANH_2], GIO - NGAY) },
  ],
  deleteProductCatalog: [
    { dau_vao: { payload: { productIds: SAN_PHAM, catalogId: DANH_MUC } },
      du_lieu: `{"item":[${SAN_PHAM}],"version_ls_catalog":${GIO},"version_catalog":${GIO}}` },
    { dau_vao: { payload: { productIds: [SAN_PHAM, SAN_PHAM_2], catalogId: DANH_MUC } },
      du_lieu: `{"item":[${SAN_PHAM},${SAN_PHAM_2}],"version_ls_catalog":${GIO},"version_catalog":${GIO}}` },
  ],
  addQuickMessage: [
    { dau_vao: { addPayload: { keyword: "chao", title: "Xin chào, shop có thể giúp gì ạ?" } },
      du_lieu: tinNhanh(12, "chao", "Xin chào, shop có thể giúp gì ạ?") },
  ],
  removeQuickMessage: [
    { dau_vao: { itemIds: 12 }, du_lieu: `{"itemIds":[12],"version":${GIO}}` },
    { dau_vao: { itemIds: [12, 13] }, du_lieu: `{"itemIds":[12,13],"version":${GIO},${SO_LON}}` },
  ],
  updateQuickMessage: [
    { dau_vao: { updatePayload: { keyword: "gia", title: "Giá đã gồm VAT" }, itemId: 13 },
      du_lieu: tinNhanh(13, "gia", "Giá đã gồm VAT") },
  ],
  lostFocus: [
    { dau_vao: {}, du_lieu: `{"status":true}` },
  ],
  keepAlive: [
    { dau_vao: {}, tra_loi: () => ({ tho: { text: `{"error_code":0,"error_message":"","data":{"config_vesion":${GIO}}}` } }),
      ket_qua: (ds, parse) => parse(ds[0]).data },
    { dau_vao: {}, tra_loi: () => ({ tho: { text: `{"error_code":-1,"error_message":"Phiên hết hạn"}` } }) },
  ],
  custom: [
    { dau_vao: { service: "group", path: "/api/group/getmg-v2", params: { gridVerMap: "{}" } }, chay: goiTho,
      du_lieu: `{"gridInfoMap":{},${SO_LON}}` },
    { dau_vao: { service: "conversation", path: "/api/conv/autodelete/updateConvers", method: "POST",
      params: { threadId: BAN, isGroup: 0, ttl: 0, clientLang: "vi" } }, chay: goiTho, du_lieu: RONG },
    { dau_vao: { service: "label", path: "/api/convlabel/get" }, chay: goiTho,
      du_lieu: `{"labelData":"[]","version":1,"lastUpdateTime":${GIO}}` },
    { dau_vao: { service: "profile", path: "/api/social/profile/changefgtobg", method: "POST" }, chay: goiTho,
      du_lieu: `{"status":true}` },
  ],
  logout: [
    { dau_vao: {}, tra_loi: traLoiDangXuat(MA_DANG_XUAT, TRANG_DANG_XUAT(SETSID)), ket_qua: () => ({ status: true }) },
    { dau_vao: {}, tra_loi: traLoiDangXuat({ tho: { text: `{"error_code":102,"error_message":"Chưa đăng nhập"}` } }, null) },
    { dau_vao: {}, tra_loi: traLoiDangXuat(MA_DANG_XUAT, TRANG_DANG_XUAT(null)) },
  ],
};
