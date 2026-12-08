//! Giới hạn tần suất lời gọi Zalo: chung theo token bucket (mặc định 1 lời gọi/giây, dồn tối đa 3); tra số điện
//! thoại (`findUser`, `findUserByUsername`, `getMultiUsersByPhones`) thêm cửa sổ trượt 1 giờ (mặc định 10 lần),
//! vì Zalo coi tra dồn dập là bất thường.
use std::collections::VecDeque;

use super::kho::CaiDat;

const MOT_GIO_MS: i64 = 3_600_000;
pub const HAM_TRA_SDT: [&str; 3] = ["findUser", "findUserByUsername", "getMultiUsersByPhones"];

pub struct GioiHan {
    moi_giay: f64,
    don_toi_da: f64,
    token: f64,
    lan_cuoi: Option<i64>,
    tra_sdt_moi_gio: usize,
    tra_sdt: VecDeque<i64>,
}

impl GioiHan {
    pub fn moi(cd: &CaiDat) -> Self {
        let don = f64::from(cd.don_toi_da.max(1));
        Self {
            moi_giay: if cd.moi_giay > 0.0 { cd.moi_giay } else { 1.0 },
            don_toi_da: don,
            token: don,
            lan_cuoi: None,
            tra_sdt_moi_gio: cd.tra_sdt_moi_gio as usize,
            tra_sdt: VecDeque::new(),
        }
    }

    /// Cài đặt giới hạn vừa đổi: áp mức mới ngay, giữ lượt còn lại (không quá mức dồn mới) và lịch sử tra số điện
    /// thoại trong giờ — đổi cài đặt không mở lại cửa sổ 1 giờ.
    pub fn cap_nhat(&mut self, cd: &CaiDat) {
        let moi = Self::moi(cd);
        self.moi_giay = moi.moi_giay;
        self.don_toi_da = moi.don_toi_da;
        self.token = self.token.min(self.don_toi_da);
        self.tra_sdt_moi_gio = moi.tra_sdt_moi_gio;
    }

    /// Xin một lượt gọi `ham` lúc `bay_gio_ms`: được → Ok (đã trừ lượt); không → Err(số ms phải chờ).
    pub fn xin(&mut self, ham: &str, bay_gio_ms: i64) -> Result<(), u64> {
        if let Some(cu) = self.lan_cuoi {
            let them = (bay_gio_ms - cu).max(0) as f64 * self.moi_giay / 1000.0;
            self.token = (self.token + them).min(self.don_toi_da);
        }
        self.lan_cuoi = Some(bay_gio_ms);
        let la_tra_sdt = HAM_TRA_SDT.contains(&ham);
        if la_tra_sdt {
            while self.tra_sdt.front().is_some_and(|t| bay_gio_ms - t >= MOT_GIO_MS) {
                self.tra_sdt.pop_front();
            }
            if self.tra_sdt.len() >= self.tra_sdt_moi_gio {
                let cu_nhat = self.tra_sdt.front().copied().unwrap_or(bay_gio_ms);
                return Err((cu_nhat + MOT_GIO_MS - bay_gio_ms).max(1) as u64);
            }
        }
        if self.token < 1.0 {
            return Err(((1.0 - self.token) * 1000.0 / self.moi_giay).ceil().max(1.0) as u64);
        }
        self.token -= 1.0;
        if la_tra_sdt {
            self.tra_sdt.push_back(bay_gio_ms);
        }
        Ok(())
    }
}
