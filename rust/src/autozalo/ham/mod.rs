//! Bộ điều phối hàm zca-js đã port: tên hàm → `FnHam`. Hàm có trong danh mục mà chưa port → `ChuaPort`
//! (không tạo lệnh CDP nào). P1 port 20 hàm Đọc (plan P0–P2 Task 11–12); P3 port phần còn lại theo nhóm
//! (plan `2026-12-08-autozalo-p3.md`), trừ 3 hàm Chrome đảm nhiệm; P5 port `requestOldMessages`, `requestOldReactions`,
//! `syncMessages`.
pub mod ban_be;
pub mod binh_chon;
pub mod chung;
pub mod dong_bo;
pub mod ho_so;
pub mod hoi_thoai;
pub mod kinh_doanh;
pub mod nhom;
pub mod phien_ham;
pub mod sticker;
pub mod tai_len;
pub mod tin_cu;
pub mod tin_nhan;

use std::time::Duration;

use serde_json::Value;

use self::chung::LoiZalo;
use super::cdp::KenhChrome;
use super::chrome::TabZalo;
use super::danh_muc::{loi_khong_co_ham, tim_ham};
use super::kenh_ws::YeuCauWs;
use super::mo_hinh::la_truthy;
use super::phien::NguCanh;
use crate::he_thong::HeThong;

pub struct MoiTruong<'a> {
    pub kenh: &'a dyn KenhChrome,
    pub tab: &'a TabZalo,
    pub nc: &'a NguCanh,
    pub he: &'a dyn HeThong,
    /// Bộ nghe sự kiện của AutoZalo (route truyền tay dừng nghe; test truyền `None` hoặc bản giả).
    pub nghe: Option<&'a dyn BoNgheHam>,
}

/// Bộ nghe không có kênh gửi WebSocket (mặc định của `BoNgheHam`).
pub const LOI_KHONG_CO_KENH_WS: &str = "Không có kênh gửi WebSocket (AutoZalo chưa nghe tab Zalo)";

/// Bộ nghe sự kiện nhìn từ hàm: `logout` dừng nghe sau khi đăng xuất (như `api.listener.stop()` của zca-js, R2);
/// `uploadAttachment` chờ khung `file_done` của tệp vừa tải (R4); hàm P5 gửi lệnh lên WebSocket của tab rồi chờ câu trả
/// lời, mỗi khung xin lượt của giới hạn tần suất chung.
pub trait BoNgheHam {
    fn dung_nghe(&self);

    /// Dữ liệu `{fileUrl, fileId}` của khung `file_done` có `fileId` này (kể cả khung tới trước khi gọi), chờ tối đa
    /// `het_gio`. Mặc định: không nghe được sự kiện.
    fn cho_file_done(&self, file_id: &str, het_gio: Duration) -> Result<Value, String> {
        let _ = het_gio;
        Err(format!("không nghe sự kiện nên không chờ được file_done của {file_id}"))
    }

    /// Gửi `yc` lên WebSocket Zalo của tab qua `kenh` của lời gọi rồi chờ câu trả lời cùng id, tối đa `het_gio` → gói đã
    /// giải (`{error_code, error_message, data}`). Mặc định: không có kênh gửi.
    fn gui_ws(&self, kenh: &dyn KenhChrome, tab: &TabZalo, yc: &YeuCauWs, het_gio: Duration) -> Result<Value, String> {
        let _ = (kenh, tab, yc, het_gio);
        Err(LOI_KHONG_CO_KENH_WS.to_owned())
    }

    /// Như `gui_ws` nhưng qua kết nối CDP của app, nên gửi được cả khi lời gọi đã bị huỷ (kênh của lời gọi từ chối mọi
    /// lệnh). Chỉ dùng cho 591 (kết thúc phiên đồng bộ). Mặc định: không có kênh gửi.
    fn gui_ws_thang(&self, yc: &YeuCauWs, het_gio: Duration) -> Result<Value, String> {
        let _ = (yc, het_gio);
        Err(LOI_KHONG_CO_KENH_WS.to_owned())
    }

    /// Chờ một lượt của giới hạn tần suất chung cho `ham`, tối đa `han`. Mặc định: không giới hạn.
    fn cho_luot(&self, ham: &str, han: Duration) -> Result<(), String> {
        let _ = (ham, han);
        Ok(())
    }

    /// Lấy sự kiện `sync_event` (`{act, data}`) kế tiếp có `data.syncId == sync_id`, kể cả sự kiện tới trước lúc chờ;
    /// chưa có thì chờ tối đa `het_gio` rồi báo lỗi. Mặc định: không nghe được sự kiện.
    fn cho_dong_bo(&self, sync_id: &str, het_gio: Duration) -> Result<Value, String> {
        let _ = het_gio;
        Err(format!("không nghe sự kiện nên không chờ được sự kiện đồng bộ {sync_id}"))
    }

    /// Tiến trình `syncMessages` mới nhất cho giao diện (`autozalo_poll`), không ghi vào sự kiện. Mặc định: bỏ qua.
    fn bao_tien_trinh(&self, tien_trinh: Value) {
        let _ = tien_trinh;
    }
}

#[derive(Debug, Clone, PartialEq)]
pub enum LoiGoi {
    ThamSo(String),
    Zalo(LoiZalo),
    ChuaPort,
    /// Lỗi xảy ra sau khi một phần đã gửi tới Zalo (vd. tin chữ của `sendMessage` đã đi, phần tệp hỏng): `da_gui` mô
    /// tả phần đã gửi, `loi` là lỗi gốc. Route nối `da_gui` vào thông báo để người dùng không gửi lại cả lời gọi.
    DaGuiMotPhan { da_gui: String, loi: Box<LoiGoi> },
}

impl From<LoiZalo> for LoiGoi {
    fn from(e: LoiZalo) -> Self {
        LoiGoi::Zalo(e)
    }
}

pub type FnHam = fn(&MoiTruong, &Value) -> Result<Value, LoiGoi>;

/// Các hàm đã port.
const BANG: &[(&str, FnHam)] = &[
    ("getOwnId", phien_ham::get_own_id),
    ("getContext", phien_ham::get_context),
    ("getCookie", phien_ham::get_cookie),
    ("fetchAccountInfo", ho_so::fetch_account_info),
    ("getUserInfo", ho_so::get_user_info),
    ("getAllFriends", ban_be::get_all_friends),
    ("getAllGroups", nhom::get_all_groups),
    ("getGroupInfo", nhom::get_group_info),
    ("getGroupMembersInfo", nhom::get_group_members_info),
    ("lastOnline", ho_so::last_online),
    ("getSettings", ho_so::get_settings),
    ("getStickers", sticker::get_stickers),
    ("getStickersDetail", sticker::get_stickers_detail),
    ("getLabels", hoi_thoai::get_labels),
    ("getPinConversations", hoi_thoai::get_pin_conversations),
    ("getArchivedChatList", hoi_thoai::get_archived_chat_list),
    ("getMute", ho_so::get_mute),
    ("getUnreadMark", hoi_thoai::get_unread_mark),
    ("getQuickMessageList", kinh_doanh::get_quick_message_list),
    ("getListBoard", binh_chon::get_list_board),
    // P3 Task 3: đọc, Bạn bè & liên hệ
    ("findUser", ban_be::find_user),
    ("findUserByUsername", ban_be::find_user_by_username),
    ("getAliasList", ban_be::get_alias_list),
    ("getAvatarUrlProfile", ban_be::get_avatar_url_profile),
    ("getExtraFriendInfo", ban_be::get_extra_friend_info),
    ("getFriendBoardList", ban_be::get_friend_board_list),
    ("getFriendRecommendations", ban_be::get_friend_recommendations),
    ("getFriendRequestStatus", ban_be::get_friend_request_status),
    ("getMiniProfiles", ban_be::get_mini_profiles),
    ("getMultiUsersByPhones", ban_be::get_multi_users_by_phones),
    ("getRelatedFriendGroup", ban_be::get_related_friend_group),
    ("getSentFriendRequest", ban_be::get_sent_friend_request),
    // P3 Task 4: đọc, Nhóm & cộng đồng; Bình chọn · Ghi chú · Nhắc hẹn
    ("getExtraGroupInfo", nhom::get_extra_group_info),
    ("getGroupBlockedMember", nhom::get_group_blocked_member),
    ("getGroupInviteBoxInfo", nhom::get_group_invite_box_info),
    ("getGroupInviteBoxList", nhom::get_group_invite_box_list),
    ("getGroupLinkDetail", nhom::get_group_link_detail),
    ("getGroupLinkInfo", nhom::get_group_link_info),
    ("getPendingGroupMembers", nhom::get_pending_group_members),
    ("getListReminder", binh_chon::get_list_reminder),
    ("getPollDetail", binh_chon::get_poll_detail),
    ("getReminder", binh_chon::get_reminder),
    ("getReminderResponses", binh_chon::get_reminder_responses),
    // P3 Task 5: đọc, Hồ sơ & tài khoản; Hội thoại; Tin nhắn
    ("decryptGlobalID", ho_so::decrypt_global_id),
    ("encryptGlobalID", ho_so::encrypt_global_id),
    ("getAvatarList", ho_so::get_avatar_list),
    ("getFullAvatar", ho_so::get_full_avatar),
    ("getListDevice", ho_so::get_list_device),
    ("getQR", ho_so::get_qr),
    ("getAutoDeleteChat", hoi_thoai::get_auto_delete_chat),
    ("getHiddenConversations", hoi_thoai::get_hidden_conversations),
    ("getCloudMessage", tin_nhan::get_cloud_message),
    ("parseLink", tin_nhan::parse_link),
    ("scanURL", tin_nhan::scan_url),
    // P3 Task 6: đọc, Sticker & GIF; Kinh doanh (đủ 70 hàm Đọc)
    ("getGiphyCategories", sticker::get_giphy_categories),
    ("getGiphyGifDictionaries", sticker::get_giphy_gif_dictionaries),
    ("getGiphyGifTrending", sticker::get_giphy_gif_trending),
    ("getStickerCategories", sticker::get_sticker_categories),
    ("getStickerCategoryDetail", sticker::get_sticker_category_detail),
    ("getStickerCategoryInfo", sticker::get_sticker_category_info),
    ("getStickerSuggestedKeywords", sticker::get_sticker_suggested_keywords),
    ("getTenorStickerMapping", sticker::get_tenor_sticker_mapping),
    ("searchGiphyGif", sticker::search_giphy_gif),
    ("searchSticker", sticker::search_sticker),
    ("getAutoReplyList", kinh_doanh::get_auto_reply_list),
    ("getBizAccount", kinh_doanh::get_biz_account),
    ("getCatalogList", kinh_doanh::get_catalog_list),
    ("getListBank", kinh_doanh::get_list_bank),
    ("getListBankAccount", kinh_doanh::get_list_bank_account),
    ("getProductCatalogList", kinh_doanh::get_product_catalog_list),
    // P3 Task 7: ghi, Bạn bè; Hồ sơ không có ảnh (khoá mặc định)
    ("acceptFriendRequest", ban_be::accept_friend_request),
    ("rejectFriendRequest", ban_be::reject_friend_request),
    ("sendFriendRequest", ban_be::send_friend_request),
    ("unblockUser", ban_be::unblock_user),
    ("undoFriendRequest", ban_be::undo_friend_request),
    ("blockUser", ban_be::block_user),
    ("removeFriend", ban_be::remove_friend),
    ("sendReport", ban_be::send_report),
    ("blockViewFeed", ban_be::block_view_feed),
    ("changeFriendAlias", ban_be::change_friend_alias),
    ("removeFriendAlias", ban_be::remove_friend_alias),
    ("reuseAvatar", ho_so::reuse_avatar),
    ("updateActiveStatus", ho_so::update_active_status),
    ("updateProfile", ho_so::update_profile),
    ("updateProfileBio", ho_so::update_profile_bio),
    ("deleteAvatar", ho_so::delete_avatar),
    ("updateLang", ho_so::update_lang),
    ("updateSettings", ho_so::update_settings),
    // P3 Task 8: ghi, Nhóm & cộng đồng không có ảnh (khoá mặc định)
    ("addGroupBlockedMember", nhom::add_group_blocked_member),
    ("addGroupDeputy", nhom::add_group_deputy),
    ("addUserToGroup", nhom::add_user_to_group),
    ("changeGroupName", nhom::change_group_name),
    ("createGroup", nhom::create_group),
    ("disableGroupLink", nhom::disable_group_link),
    ("enableGroupLink", nhom::enable_group_link),
    ("inviteUserToGroups", nhom::invite_user_to_groups),
    ("joinGroupInviteBox", nhom::join_group_invite_box),
    ("joinGroupLink", nhom::join_group_link),
    ("removeGroupBlockedMember", nhom::remove_group_blocked_member),
    ("removeGroupDeputy", nhom::remove_group_deputy),
    ("reviewPendingMemberRequest", nhom::review_pending_member_request),
    ("updateGroupSettings", nhom::update_group_settings),
    ("changeGroupOwner", nhom::change_group_owner),
    ("deleteGroupInviteBox", nhom::delete_group_invite_box),
    ("disperseGroup", nhom::disperse_group),
    ("leaveGroup", nhom::leave_group),
    ("removeUserFromGroup", nhom::remove_user_from_group),
    ("upgradeGroupToCommunity", nhom::upgrade_group_to_community),
    // P3 Task 9: ghi, Bình chọn · Ghi chú · Nhắc hẹn và Hội thoại (khoá mặc định)
    ("addPollOptions", binh_chon::add_poll_options),
    ("createNote", binh_chon::create_note),
    ("createPoll", binh_chon::create_poll),
    ("createReminder", binh_chon::create_reminder),
    ("editNote", binh_chon::edit_note),
    ("editReminder", binh_chon::edit_reminder),
    ("lockPoll", binh_chon::lock_poll),
    ("sharePoll", binh_chon::share_poll),
    ("votePoll", binh_chon::vote_poll),
    ("removeReminder", binh_chon::remove_reminder),
    ("updateAutoDeleteChat", hoi_thoai::update_auto_delete_chat),
    ("deleteChat", hoi_thoai::delete_chat),
    ("addUnreadMark", hoi_thoai::add_unread_mark),
    ("removeUnreadMark", hoi_thoai::remove_unread_mark),
    ("resetHiddenConversPin", hoi_thoai::reset_hidden_convers_pin),
    ("setHiddenConversations", hoi_thoai::set_hidden_conversations),
    ("setMute", hoi_thoai::set_mute),
    ("setPinnedConversations", hoi_thoai::set_pinned_conversations),
    ("updateArchivedChatList", hoi_thoai::update_archived_chat_list),
    ("updateHiddenConversPin", hoi_thoai::update_hidden_convers_pin),
    ("updateLabels", hoi_thoai::update_labels),
    // P3 Task 10: ghi, Kinh doanh không có ảnh và Phiên & nâng cao (khoá mặc định)
    ("createAutoReply", kinh_doanh::create_auto_reply),
    ("createBankAccount", kinh_doanh::create_bank_account),
    ("createCatalog", kinh_doanh::create_catalog),
    ("createProductCatalog", kinh_doanh::create_product_catalog),
    ("deleteAutoReply", kinh_doanh::delete_auto_reply),
    ("registerCatalog", kinh_doanh::register_catalog),
    ("updateAutoReply", kinh_doanh::update_auto_reply),
    ("updateBankAccount", kinh_doanh::update_bank_account),
    ("updateCatalog", kinh_doanh::update_catalog),
    ("updateProductCatalog", kinh_doanh::update_product_catalog),
    ("deleteBankAccount", kinh_doanh::delete_bank_account),
    ("deleteCatalog", kinh_doanh::delete_catalog),
    ("deleteProductCatalog", kinh_doanh::delete_product_catalog),
    ("addQuickMessage", kinh_doanh::add_quick_message),
    ("removeQuickMessage", kinh_doanh::remove_quick_message),
    ("updateQuickMessage", kinh_doanh::update_quick_message),
    ("lostFocus", phien_ham::lost_focus),
    ("keepAlive", phien_ham::keep_alive),
    ("custom", phien_ham::custom),
    ("logout", phien_ham::logout),
    ("requestOldMessages", tin_cu::request_old_messages),
    ("requestOldReactions", tin_cu::request_old_reactions),
    ("syncMessages", dong_bo::sync_messages),
    // P3 Task 11: ghi, Tin nhắn không có tệp (khoá mặc định; nhóm Gửi tin)
    ("addReaction", tin_nhan::add_reaction),
    ("sendDeliveredEvent", tin_nhan::send_delivered_event),
    ("sendSeenEvent", tin_nhan::send_seen_event),
    ("sendTypingEvent", tin_nhan::send_typing_event),
    ("deleteMessage", tin_nhan::delete_message),
    ("undo", tin_nhan::undo),
    ("sendSticker", sticker::send_sticker),
    ("sendCard", tin_nhan::send_card),
    ("sendLink", tin_nhan::send_link),
    ("sendBankCard", kinh_doanh::send_bank_card),
    ("forwardMessage", tin_nhan::forward_message),
    // P3 Task 12: có tệp (khoá mặc định; uploadAttachment thuộc nhóm Gửi tin)
    ("changeAccountAvatar", ho_so::change_account_avatar),
    ("changeGroupAvatar", nhom::change_group_avatar),
    ("uploadProductPhoto", kinh_doanh::upload_product_photo),
    ("uploadAttachment", tin_nhan::upload_attachment),
    // P3 Task 13: nhóm Gửi tin
    ("sendMessage", tin_nhan::send_message),
    ("sendVideo", tin_nhan::send_video),
    ("sendVoice", tin_nhan::send_voice),
];

/// `JSON.parse(x)` của JS trên giá trị JSON `x`: chuỗi thì parse (chính xác, số lớn không làm tròn); null / số /
/// boolean qua `String(x)` vẫn là chính nó; thiếu, mảng, đối tượng → JSON.parse ném lỗi → lỗi giải mã.
pub(crate) fn parse_kieu_js(v: Option<&Value>) -> Result<Value, LoiZalo> {
    match v {
        Some(Value::String(s)) => serde_json::from_str(s).map_err(|_| LoiZalo::GiaiMa),
        Some(v @ (Value::Null | Value::Bool(_) | Value::Number(_))) => Ok(v.clone()),
        _ => Err(LoiZalo::GiaiMa),
    }
}

/// `AvatarSize.Small` của zca-js.
pub(crate) const ANH_NHO: i64 = 120;
/// `AvatarSize.Medium` của zca-js.
pub(crate) const ANH_VUA: i64 = 160;
/// `AvatarSize.Large` của zca-js.
pub(crate) const ANH_LON: i64 = 240;

/// Tham số `ten` như tham số JS có giá trị mặc định: thiếu khoá (undefined) → `mac_dinh`; có (kể cả `null`) → giữ.
pub(crate) fn tham_so_hoac(p: &Value, ten: &str, mac_dinh: Value) -> Value {
    p.get(ten).cloned().unwrap_or(mac_dinh)
}

/// `o[ten] ?? mac_dinh` của JS: thiếu khoá hoặc `null` → `mac_dinh`; có thì giữ nguyên giá trị.
pub(crate) fn khac_rong_hoac(o: &Value, ten: &str, mac_dinh: Value) -> Value {
    match o.get(ten) {
        None | Some(Value::Null) => mac_dinh,
        Some(v) => v.clone(),
    }
}

/// Tham số đối tượng của zca-js (`payload`, `options`…): thiếu hoặc `null` coi như `{}` (zca-js lỗi TypeError);
/// không phải đối tượng → lỗi tham số.
pub(crate) fn doi_tuong(p: &Value, ten: &str) -> Result<Value, LoiGoi> {
    match p.get(ten) {
        None | Some(Value::Null) => Ok(Value::Object(serde_json::Map::new())),
        Some(v @ Value::Object(_)) => Ok(v.clone()),
        Some(_) => Err(LoiGoi::ThamSo(format!("{ten} phải là đối tượng JSON"))),
    }
}

/// Tham số bắt buộc kiểu `number` (id bình chọn…): thiếu, `0` (zca-js `if (!x)`) hay không phải số → lỗi tham số.
pub(crate) fn so_bat_buoc(p: &Value, ten: &str) -> Result<Value, LoiGoi> {
    match p.get(ten) {
        Some(v @ Value::Number(n)) if n.as_f64() != Some(0.0) => Ok(v.clone()),
        Some(Value::Number(_)) | None | Some(Value::Null) => Err(LoiGoi::ThamSo(format!("Thiếu {ten}"))),
        Some(_) => Err(LoiGoi::ThamSo(format!("{ten} phải là số"))),
    }
}

/// Id bắt buộc kiểu `string` của zca-js. Chặt hơn zca-js: thiếu, rỗng hay không phải chuỗi (số JSON > 2^53 đã mất
/// chữ số) → lỗi tham số, không gửi yêu cầu Zalo sẽ từ chối.
pub(crate) fn chuoi_bat_buoc(p: &Value, ten: &str) -> Result<String, LoiGoi> {
    match p.get(ten) {
        Some(Value::String(s)) if !s.is_empty() => Ok(s.clone()),
        None | Some(Value::Null) | Some(Value::String(_)) => Err(LoiGoi::ThamSo(format!("Thiếu {ten}"))),
        Some(_) => Err(LoiGoi::ThamSo(format!("{ten} phải là chuỗi"))),
    }
}

/// Chuỗi bắt buộc nhưng được rỗng (nội dung người dùng gõ: lời nhắn, biệt danh, trạng thái).
pub(crate) fn chuoi_duoc_rong(p: &Value, ten: &str) -> Result<String, LoiGoi> {
    match p.get(ten) {
        Some(Value::String(s)) => Ok(s.clone()),
        None | Some(Value::Null) => Err(LoiGoi::ThamSo(format!("Thiếu {ten}"))),
        Some(_) => Err(LoiGoi::ThamSo(format!("{ten} phải là chuỗi"))),
    }
}

/// Số bắt buộc, được bằng 0 (giá trị enum, cài đặt bật/tắt).
pub(crate) fn so_duoc_0(p: &Value, ten: &str) -> Result<Value, LoiGoi> {
    match p.get(ten) {
        Some(v @ Value::Number(_)) => Ok(v.clone()),
        None | Some(Value::Null) => Err(LoiGoi::ThamSo(format!("Thiếu {ten}"))),
        Some(_) => Err(LoiGoi::ThamSo(format!("{ten} phải là số"))),
    }
}

/// Đối tượng bắt buộc (zca-js đọc thẳng `payload.x`: thiếu là TypeError).
pub(crate) fn doi_tuong_bat_buoc(p: &Value, ten: &str) -> Result<Value, LoiGoi> {
    match p.get(ten) {
        Some(v @ Value::Object(_)) => Ok(v.clone()),
        None | Some(Value::Null) => Err(LoiGoi::ThamSo(format!("Thiếu {ten}"))),
        Some(_) => Err(LoiGoi::ThamSo(format!("{ten} phải là đối tượng"))),
    }
}

/// `o[ten] ?? mac_dinh` cho trường số tuỳ chọn: thiếu hoặc `null` → `mac_dinh`; có mà không phải số → lỗi tham số.
pub(crate) fn so_hoac(o: &Value, ten: &str, mac_dinh: Value) -> Result<Value, LoiGoi> {
    match o.get(ten) {
        None | Some(Value::Null) => Ok(mac_dinh),
        Some(v @ Value::Number(_)) => Ok(v.clone()),
        Some(_) => Err(LoiGoi::ThamSo(format!("{ten} phải là số"))),
    }
}

/// `o[ten] ?? mac_dinh` cho trường chuỗi tuỳ chọn (được rỗng): thiếu hoặc `null` → `mac_dinh`; có mà không phải chuỗi
/// → lỗi tham số.
pub(crate) fn chuoi_hoac(o: &Value, ten: &str, mac_dinh: &str) -> Result<String, LoiGoi> {
    match o.get(ten) {
        None | Some(Value::Null) => Ok(mac_dinh.to_owned()),
        Some(Value::String(s)) => Ok(s.clone()),
        Some(_) => Err(LoiGoi::ThamSo(format!("{ten} phải là chuỗi"))),
    }
}

/// Trường boolean zca-js gửi nguyên giá trị (không đổi sang 1/0): phải là `true`/`false`.
pub(crate) fn bool_bat_buoc(p: &Value, ten: &str) -> Result<bool, LoiGoi> {
    p.get(ten).and_then(Value::as_bool).ok_or_else(|| LoiGoi::ThamSo(format!("{ten} phải là true/false")))
}

/// Cờ bắt buộc chọn giữa hai việc ngược nhau (ẩn/hiện, ghim/bỏ ghim, lưu trữ/bỏ lưu trữ): thiếu hoặc `null` → lỗi
/// tham số (zca-js coi như `false`); có thì theo truthy của JS.
pub(crate) fn co_bat_buoc(p: &Value, ten: &str) -> Result<bool, LoiGoi> {
    match p.get(ten) {
        None | Some(Value::Null) => Err(LoiGoi::ThamSo(format!("Thiếu {ten}"))),
        Some(v) => Ok(la_truthy(v)),
    }
}

/// `{a: o.x, b: o.y…}` của JS rồi `JSON.stringify`: trường thiếu (undefined) bị bỏ, `null` giữ nguyên.
pub(crate) fn chon_truong(o: &Value, cap: &[(&str, &str)]) -> Value {
    let mut m = serde_json::Map::new();
    for (moi, cu) in cap {
        if let Some(v) = o.get(*cu) {
            m.insert((*moi).to_owned(), v.clone());
        }
    }
    Value::Object(m)
}

/// Id kiểu `string | string[]` của zca-js: một chuỗi thành mảng một phần tử; chặt như `chuoi_bat_buoc` (mảng rỗng,
/// phần tử rỗng hay không phải chuỗi → lỗi tham số).
pub(crate) fn mot_hay_nhieu_chuoi(p: &Value, ten: &str) -> Result<Vec<String>, LoiGoi> {
    let sai = || LoiGoi::ThamSo(format!("{ten} phải là chuỗi hoặc mảng chuỗi khác rỗng"));
    match p.get(ten) {
        Some(Value::Array(a)) if !a.is_empty() => a
            .iter()
            .map(|x| x.as_str().filter(|s| !s.is_empty()).map(str::to_owned).ok_or_else(sai))
            .collect(),
        Some(Value::Array(_)) => Err(sai()),
        _ => chuoi_bat_buoc(p, ten).map(|s| vec![s]),
    }
}

pub fn da_port(ten: &str) -> bool {
    BANG.iter().any(|(t, _)| *t == ten)
}

/// Tên zca-js của mọi hàm đã port, theo thứ tự trong bảng.
pub fn cac_ham_da_port() -> Vec<&'static str> {
    BANG.iter().map(|(t, _)| *t).collect()
}

pub fn goi_ham(mt: &MoiTruong, ten: &str, tham_so: &Value) -> Result<Value, LoiGoi> {
    match BANG.iter().find(|(t, _)| *t == ten) {
        Some((_, f)) => f(mt, tham_so),
        None if tim_ham(ten).is_some() => Err(LoiGoi::ChuaPort),
        None => Err(LoiGoi::ThamSo(loi_khong_co_ham(ten))),
    }
}
