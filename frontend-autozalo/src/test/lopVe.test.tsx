import {test,expect} from 'vitest';
import {render,screen,waitFor} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {KhungBaLop} from '../components/KhungBaLop';

const css=()=>readFileSync(resolve(process.cwd(),'src/styles/app.css'),'utf8').replace(/\s+/g,'');

test('khong_co_webgl_thi_bo_canvas_khong_loi',async()=>{
 // jsdom không có WebGL: hai lớp vẽ tự bỏ, nội dung vẫn hiện (nền CSS của body thay chỗ lớp 1)
 render(<KhungBaLop nen="light"><p>nội dung</p></KhungBaLop>);
 expect(screen.getByText('nội dung')).toBeInTheDocument();
 await waitFor(()=>expect(document.querySelectorAll('canvas')).toHaveLength(0));
});

test('lop_kim_loai_khong_chan_bam_va_token_hai_nen',()=>{
 const c=css();
 expect(c).toMatch(/\.lop-kim-loai\{[^}]*pointer-events:none/);
 expect(c).toMatch(/:root\{[^}]*--noi-1:#eef1ed/);
 expect(c).toMatch(/\[data-theme=dark\]\{[^}]*--noi-1:#262a31/);
 // khung cuộn nằm trong mép trong của dải kim loại (6px + 16px): thanh cuộn và chữ không bao giờ nằm dưới dải;
 // nội dung vẫn cách mép cửa sổ 36px (22 + 14)
 expect(c).toMatch(/\.noi-dung\{[^}]*inset:22px[^}]*padding:14px/);
 expect(c).toMatch(/\.noi-dung\{[^}]*border-radius:18px/);
 // thanh cuộn và ô nhập theo nền của app, không theo nền của Windows
 expect(c).toMatch(/:root\{[^}]*color-scheme:light/);
 expect(c).toMatch(/\[data-theme=dark\]\{[^}]*color-scheme:dark/);
 // cửa sổ hẹp (spec mục 2): dưới 1100px còn 2 cột, Kết nối chiếm cả hàng đầu; dưới 760px còn 1 cột, Kết nối đứng đầu
 expect(c).toMatch(/@media\(max-width:1100px\)\{[^@]*\.bento\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 expect(c).toMatch(/@media\(max-width:1100px\)\{[^@]*\.o-ket-noi\{[^}]*grid-column:1\/-1/);
 expect(c).toMatch(/@media\(max-width:760px\)\{[^@]*\.bento\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
 expect(c).toMatch(/@media\(max-width:760px\)\{[^@]*\.o-ket-noi\{[^}]*order:-1/);
 // thanh trên vẫn ở trên cùng khi ô Kết nối được kéo lên
 expect(c).toMatch(/\.thanh-tren\{[^}]*order:-2/);
});

test('thu_tu_xep_chong_va_tuong_phan_nen_toi',()=>{
 const c=css();
 // menu chuyển app (z-index 30) ở trong ngữ cảnh xếp chồng của lưới: nằm dưới lớp phủ Hàm zca-js (10) và hộp thoại (20)
 expect(c).toMatch(/\.bento\{[^}]*isolation:isolate/);
 // lớp phủ che kín vùng nội dung (cả khe 36px quanh bảng), không lộ dashboard phía sau
 expect(c).toMatch(/\.lop-phu-ham\{[^}]*inset:0/);
 // chữ nút nguy hiểm trên nền tối đủ tương phản (#c62828 trên nền tối chỉ khoảng 2,5:1)
 expect(c).toMatch(/\[data-theme=dark\]\.btn\.nguy\{[^}]*color:#ff9c94/);
 // nền lớp phủ đục (chữ dashboard phía sau không lộ qua khe quanh bảng)
 expect(c).toMatch(/\.lop-phu-ham\{[^}]*background:linear-gradient\(180deg,var\(--nen-1\),var\(--nen-2\)\)/);
 // nút chính trên nền tối: chữ tối trên nền lavender (chữ trắng chỉ khoảng 1,8:1)
 expect(c).toMatch(/\[data-theme=dark\]\.btn\.chinh\{[^}]*color:var\(--chu-tren-nhan\)/);
});

test('nhip_sang_dang_nghe_chi_dung_transform_opacity',()=>{
 // box-shadow động bắt vẽ lại mỗi khung suốt lúc đang nghe; transform/opacity trên ::after do compositor làm
 const c=css();
 const kf=c.match(/@keyframeslan-sang\{.*?\}\}/)?.[0]??'';
 expect(kf).toMatch(/transform/);expect(kf).not.toMatch(/box-shadow/);
 expect(c).toMatch(/\.nut-ket-noi\.dang-nghe::after\{[^}]*animation:lan-sang/);
 expect(c).not.toMatch(/\.nut-ket-noi\.dang-nghe\{[^}]*animation/);
});
