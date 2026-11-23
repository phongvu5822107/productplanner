/** Nền: ảnh tĩnh theo nhóm thiết kế (Sakura: vườn anh đào; Steampunk: xưởng
 *  đồng thau — `DESIGNS[id].nen`), làm mờ theo thanh "Làm mờ", phủ vignette.
 *
 *  Ba lớp, đúng thứ tự:
 *
 *      bg__media   ảnh nền của thiết kế, blur(--bg-blur) + nới mép bù blur
 *      bg__scrim   lớp phủ màu --scrim (token theo thiết kế và nền sáng/tối)
 *      bg__vig     vignette, tối bốn góc để mắt dồn vào giữa
 *
 *  Nền video (sakura.mp4, công tắc Động/Tĩnh) đã bỏ 21/10/2026: 576KB nạp mỗi
 *  lần mở app và giải mã liên tục chỉ để nhìn qua một lớp mờ. Test
 *  `test_nen_chi_con_anh_tinh` (rust/tests/giao_dien.rs) chặn nó quay lại.
 *
 *  **Vì sao làm mờ ở ĐÂY chứ không phải trên panel.** `backdrop-filter` trên
 *  `.panel` không chạy: `.drum__rig` có `transform-style: preserve-3d` nên nó
 *  là một backdrop root, và panel sẽ lấy mẫu một vùng rỗng. Không phải chậm —
 *  là không có tác dụng nào. Làm mờ chính lớp nền cho ra đúng cảm giác kính
 *  mờ, chạy được ở mọi nơi, và tốn đúng một lần lọc trên GPU.
 */
import { useThietKe } from '@/design/context'
import './backdrop.css'

export function Backdrop() {
  const { nen } = useThietKe()
  return (
    <div className="bg" aria-hidden="true">
      {nen ? <img className="bg__media" src={nen} alt="" /> : <div className="bg__grid" />}
      <div className="bg__scrim" />
      <div className="bg__vig" />
    </div>
  )
}
