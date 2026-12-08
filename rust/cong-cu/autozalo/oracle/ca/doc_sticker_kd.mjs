// Plan P3 Task 6: 10 hàm đọc nhóm Sticker & GIF và 6 hàm đọc nhóm Kinh doanh.
const BAN = "100000000000000094";
const SO_LON = `"so_lon_thu":7161991069879535952`;
const GIF = (id) => `{"id":"${id}","title":"<che>","url":"https://media.giphy.test/${id}.gif","width":480,"height":270}`;
const STICKER = (id) => `{"sticker_id":${id},"cate_id":10001,"type":7,"stickerUrl":"https://stc.zalo.test/${id}.png"}`;

export const CA = {
  getGiphyCategories: [
    { dau_vao: {}, du_lieu: `{"data_list":[{"name":"Vui","gif":${GIF("g1")}}],"has_more":1,${SO_LON}}` },
    { dau_vao: { offset: 10, limit: 5 }, du_lieu: `{"data_list":[],"has_more":0}` },
  ],
  getGiphyGifDictionaries: [
    { dau_vao: {}, du_lieu: `{"data_list":[{"keyword":"chào","gif":${GIF("d1")}}],"has_more":0,${SO_LON}}` },
  ],
  getGiphyGifTrending: [
    { dau_vao: {}, du_lieu: `{"data_list":[${GIF("t1")}],"has_more":1}` },
    { dau_vao: { offset: 20, limit: 20 }, du_lieu: `{"data_list":[],"has_more":0}` },
  ],
  getStickerCategories: [
    { dau_vao: {}, du_lieu: `{"dataUrl":"https://stc.zalo.test/cate.json","cs":"<che>","exCateIds":[10002],"data":[],${SO_LON}}` },
  ],
  getStickerCategoryDetail: [
    { dau_vao: { cateId: 10001 }, du_lieu: `[${STICKER(21001)},${STICKER(21002)}]` },
    { dau_vao: { cateId: 99999 }, loi: { error_code: 112, error_message: "Không tìm thấy bộ sticker" } },
  ],
  getStickerCategoryInfo: [
    { dau_vao: { categoryId: 10001 }, du_lieu: `{"cate_id":10001,"name":"Mèo <che>","totalSticker":24,${SO_LON}}` },
  ],
  getStickerSuggestedKeywords: [
    { dau_vao: {}, du_lieu: `{"keywords":["chào","cảm ơn"],"expired_time":1000000000150,"word_search":1}` },
  ],
  getTenorStickerMapping: [
    { dau_vao: {}, du_lieu: `{"tenor_sticker_map":{"t1":{"id":21001,"cate_id":10001}},"expired_time":1000000000151}` },
  ],
  searchGiphyGif: [
    { dau_vao: { keyword: "mèo" }, du_lieu: `{"data_list":[${GIF("s1")}],"has_more":1,${SO_LON}}` },
    { dau_vao: { keyword: "cat", offset: 10, limit: 20 }, du_lieu: `{"data_list":[],"has_more":0}` },
  ],
  searchSticker: [
    { dau_vao: { keyword: "mèo" }, du_lieu: `[${STICKER(21001)}]` },
    { dau_vao: { keyword: "cat", limit: 10 }, du_lieu: `[]` },
  ],
  getAutoReplyList: [
    { dau_vao: {}, du_lieu: `{"item":[{"id":1,"weight":0,"enable":true,"content":"Cảm ơn <che>","scope":0,"uids":[]}],` +
      `"version":2,${SO_LON}}` },
  ],
  getBizAccount: [
    { dau_vao: { friendId: BAN }, du_lieu: `{"biz":{"desc":null,"cate":1,"addr":"","website":"","email":""},` +
      `"setting_start_page":{"enable_biz_label":1,"enable_cate":1,"enable_add":0,"cta_profile":0,"cta_catalog":"<che>"},` +
      `"pkgId":1,${SO_LON}}` },
  ],
  getCatalogList: [
    { dau_vao: {}, du_lieu: `{"items":[{"id":"7000000000000000001","name":"Danh mục <che>","version":1}],"version":1,` +
      `"has_more":0,${SO_LON}}` },
    { dau_vao: { payload: { limit: 5, lastProductId: 123, page: 1 } }, du_lieu: `{"items":[],"version":1,"has_more":0}` },
  ],
  getListBank: [
    { dau_vao: {}, du_lieu: `{"banks":[{"bin":"970436","name":"Ngân hàng <che>","short_name":"<che>"}]}` },
  ],
  getListBankAccount: [
    { dau_vao: {}, du_lieu: `{"hasMore":false,"total":0,"myBanks":[]}` },
    { dau_vao: { page: 1, limit: 5 }, loi: { error_code: 102, error_message: "Không có quyền" } },
  ],
  getProductCatalogList: [
    { dau_vao: { payload: { catalogId: "7000000000000000001" } }, du_lieu: `{"items":[{"product_id":"7100000000000000001",` +
      `"price":"10000","name":"Sản phẩm <che>"}],"version":3,"has_more":0,${SO_LON}}` },
    { dau_vao: { payload: { catalogId: "7000000000000000001", limit: 10, versionCatalog: 2, lastProductId: "7100000000000000001",
      page: 1 } }, du_lieu: `{"items":[],"version":3,"has_more":0}` },
  ],
};
