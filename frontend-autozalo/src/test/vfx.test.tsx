/** Hiệu ứng chuyển app (spec 2026-12-18): AutoZalo đánh dấu số, thanh, vai trò skeleton và báo sẵn sàng
 *  khi thống kê đầu tiên về (kể cả khi route lỗi). */
import {test,expect,vi,afterEach} from 'vitest';
import {render,screen,waitFor,act} from '@testing-library/react';
import App from '../App';
import {sanSang} from '@chung/chuyen-app';
import {tachSo} from '@chung/chuyen-app/chu';
import {giaApi} from './giaApi';

vi.mock('@chung/chuyen-app',async(goc)=>({...await goc<typeof import('@chung/chuyen-app')>(),sanSang:vi.fn()}));
afterEach(()=>{vi.mocked(sanSang).mockClear();vi.unstubAllGlobals()});
const nghi=()=>act(async()=>{await new Promise(r=>setTimeout(r,30))});

test('so_lieu_danh_dau',async()=>{
 giaApi();render(<App/>);await screen.findByText('Hội thoại có tin');await waitFor(()=>expect(document.querySelectorAll('b.so-lon')[0]?.textContent).not.toBe('—'));
 const so=Array.from(document.querySelectorAll('b.so-lon'));expect(so).toHaveLength(2);
 for(const b of so){expect(b).toHaveAttribute('data-vfx','so');expect(tachSo(b.textContent??'')).not.toBeNull()}
 const loai=Array.from(document.querySelectorAll('.o-loai b'));expect(loai.length).toBeGreaterThan(0);
 for(const b of loai)expect(b).toHaveAttribute('data-vfx','so');
 expect(document.querySelector('.chan-o [data-vfx]')).toBeNull();
});
test('tin_theo_ngay_cot_va_top3',async()=>{
 giaApi();render(<App/>);await screen.findByRole('table',{name:'Top 3 nhóm'});
 const cot=Array.from(document.querySelectorAll('span.cot'));expect(cot).toHaveLength(14);
 for(const c of cot)expect(c).toHaveAttribute('data-vfx-thanh','y');
 for(const s of Array.from(document.querySelectorAll('span.so-cot')))expect(s).toHaveAttribute('data-vfx','so');
 const top=screen.getByRole('table',{name:'Top 3 nhóm'});
 expect(top.querySelector('[data-vfx-thanh="x"]')).not.toBeNull();expect(top.querySelector('[data-vfx="so"]')).not.toBeNull();
});
test('su_kien_truc_tiep_tinh',async()=>{
 giaApi();render(<App/>);await nghi();
 const sk=document.querySelector('section.o-su-kien')!;expect(sk).toHaveAttribute('data-vfx-tinh');expect(sk.querySelector('[data-vfx]')).toBeNull();
});
test('vai_tro_skeleton',async()=>{
 giaApi();render(<App/>);await nghi();
 for(const v of ['0','1','2','3','4','5'])expect(document.querySelectorAll(`[data-vfx-khoi="${v}"]`),`vai trò ${v}`).toHaveLength(1);
 expect(document.querySelector('header.thanh-tren')).toHaveAttribute('data-vfx-khoi','0');
 expect(document.querySelector('.ten-app')).toHaveAttribute('data-vfx-khoi','5');
 expect(document.querySelector('button.nut-ket-noi')).toHaveAttribute('data-vfx-tron');
});
test('san_sang_khi_co_thong_ke',async()=>{
 giaApi();render(<App/>);
 await waitFor(()=>expect(sanSang).toHaveBeenCalledTimes(1));await nghi();expect(sanSang).toHaveBeenCalledTimes(1);
});
test('route_thong_ke_loi_van_san_sang',async()=>{
 giaApi({autozalo_thong_ke:{error:'hỏng'}});render(<App/>);
 await waitFor(()=>expect(sanSang).toHaveBeenCalledTimes(1));
});
