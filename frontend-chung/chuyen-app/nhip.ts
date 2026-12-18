/** Nhịp của cảnh out / cảnh in (ms). Mọi con số theo spec, mục 1 "Nhịp". */

export const OUT = 1300
export const IN = 1550
export const CAP = 3000
/** Còn dưới mức này thì bỏ cảnh in. */
export const NGUONG_BO = 620
/** Icon ở giữa to gấp TO lần icon góc. */
export const TO = 5.2
export const SO_KHOI = 20
/** Bản ghi nối cũ hơn mức này thì bỏ qua. */
export const HAN_NOI = 5000
/** Lớp hiệu ứng tự gỡ ở t0 + CHOT_CHAN dù chuyện gì xảy ra. */
export const CHOT_CHAN = 3500
/** DOM của app yên chừng này thì coi là đã vẽ xong. */
export const YEN_DOM = 150
/** Chu kỳ nhấp nháy khi chờ dữ liệu. */
export const CHU_KY_CHO = 900

export const MOC_OUT = {
  noiDung: [0, 800],
  khoiHien: { lech: 12, dai: 500 },
  ma: [0, 600],
  iconBay: [200, 1000],
  thuNet: [750, 1100],
  khungTron: [750, 1050],
  bienDang: [800, 1300],
} as const

export const MOC_IN = {
  veNet: [0, 550],
  khungMo: [250, 550],
  iconVe: [450, 1050],
  khoiTan: { tu: 350, lech: 10, dai: 450 },
  noiDungHien: [350, 1000],
  chu: [550, 1550],
} as const

export const EASE = {
  noiDungRa: 'cubic-bezier(.4,0,.2,1)',
  khoiHien: 'ease-out',
  iconRa: 'cubic-bezier(.3,0,.2,1)',
  net: 'cubic-bezier(.45,0,.25,1)',
  bienDang: 'cubic-bezier(.65,0,.35,1)',
  iconVe: 'cubic-bezier(.5,0,.2,1)',
  khoiTan: 'ease-out',
  noiDungHien: 'cubic-bezier(.2,.7,.2,1)',
  thanh: 'cubic-bezier(.2,.8,.2,1)',
} as const

/** Thời gian còn lại của ngân sách 3 s, tính từ t0. */
export function conLai(t0: number, bayGio: number): number {
  return CAP - (bayGio - t0)
}

/** Cảnh in chạy đủ, rút ngắn theo k, hay bị bỏ. */
export function cheDoIn(R: number): { loai: 'du' | 'rut' | 'bo'; k: number } {
  if (R >= IN) return { loai: 'du', k: 1 }
  if (R >= NGUONG_BO) return { loai: 'rut', k: R / IN }
  return { loai: 'bo', k: 0 }
}
