import {test,expect,afterEach,vi} from 'vitest';
import {render,screen,within,act,fireEvent} from '@testing-library/react';
import App from '../App';
import {useThongKe} from '../hooks/useThongKe';
import {gioPhutNgay,kichThuoc,ngayNgan,soVi} from '../lib/dinhDang';
import {TK_MAU,giaApi} from './giaApi';
afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals();sessionStorage.clear()});

const TK_RONG={hom_nay:{ngay:'2026-12-16',so_tin:0},tong:{so_tin:0,tu_ngay:null,hoi_thoai_ca_nhan:0,hoi_thoai_nhom:0},
 theo_ngay:TK_MAU.theo_ngay.map(d=>({...d,so_tin:0})),nhom:[],su_kien:[],so_dong_su_kien:0,db:{kich_thuoc:null,ghi_gan_nhat:null},
 luu_su_kien:true};

test('dinh_dang',()=>{
 expect(soVi(12345)).toBe('12.345');
 expect(kichThuoc(3244032)).toBe('3,1 MB');expect(kichThuoc(524288)).toBe('512,0 KB');
 expect(ngayNgan('2026-12-16')).toBe('16/12');
 expect(gioPhutNgay(new Date(2026,11,16,9,5).getTime())).toBe('09:05 16/12');
});

test('hai_o_so_va_su_kien_da_ghi',async()=>{
 giaApi();render(<App/>);
 expect(await screen.findByText('Tin hôm nay · 16/12')).toBeInTheDocument();
 expect(screen.getByText('Tổng 6 tin nhận từ 26/11')).toBeInTheDocument();
 expect(screen.getByText('3 cá nhân · 2 nhóm')).toBeInTheDocument();
 expect(screen.getByText('gồm cả tin gửi đi')).toBeInTheDocument();
 expect(screen.getByText('autozalo.db · 3,1 MB')).toBeInTheDocument();
 expect(screen.getByText(/^Ghi gần nhất \d{2}:\d{2} 16\/12$/)).toBeInTheDocument();
});

test('bieu_do_14_cot_va_top_3',async()=>{
 giaApi();render(<App/>);
 const cot=within(await screen.findByRole('list',{name:'Tin nhận theo ngày'})).getAllByRole('listitem');
 expect(cot).toHaveLength(14);expect(cot[13]).toHaveTextContent('16/12');expect(cot[13]).toHaveTextContent('2');
 // spec mục 8: tiêu đề phụ của biểu đồ có khoảng ngày (nhãn cột chỉ ghi ngày)
 expect(screen.getByText('tin nhận theo giờ gửi · 03/12–16/12')).toBeInTheDocument();
 const bang=screen.getByRole('table',{name:'Top 3 nhóm'});
 expect(within(bang).getAllByRole('columnheader').map(c=>c.textContent)).toEqual(['#','Nhóm','Số tin','Tỷ trọng']);
 const dong=within(bang).getAllByRole('row').slice(1);
 expect(dong.map(r=>r.textContent)).toEqual([expect.stringContaining('1002'),expect.stringContaining('1001')]);
 expect(within(dong[0]!).getAllByRole('cell')[0]).toHaveTextContent('1');
 // thanh tỷ trọng so với nhóm đứng đầu
 expect(dong.map(r=>r.querySelector<HTMLElement>('.thanh-ty-trong')?.style.width)).toEqual(['100%','50%']);
 expect(screen.getByText('2 nhóm · 3 tin')).toBeInTheDocument();
});

test('cac_o_rong',async()=>{
 giaApi({autozalo_thong_ke:TK_RONG});render(<App/>);
 expect(await screen.findByText('Chưa có sự kiện')).toBeInTheDocument();
 expect(screen.getByText('Chưa có tin nhóm')).toBeInTheDocument();
 expect(screen.getByText('Chưa có tin nhận')).toBeInTheDocument();
 const cot=within(screen.getByRole('list',{name:'Tin nhận theo ngày'})).getAllByRole('listitem');
 expect(cot).toHaveLength(14);
 for(const c of cot)expect(c.querySelector<HTMLElement>('.cot')?.style.height).toBe('3px');
 expect(document.body.textContent).not.toMatch(/NaN|undefined|Infinity/);
});

test('su_kien_da_ghi_5_loai_va_khac',async()=>{
 const su_kien=([['message',50],['reaction',40],['typing',30],['undo',20],['seen',10],['delivered',5],['group_event',1]] as const)
  .map(([loai,so])=>({loai,so}));
 giaApi({autozalo_thong_ke:{...TK_MAU,su_kien}});render(<App/>);
 const o=within(await screen.findByRole('list',{name:'Sự kiện đã ghi theo loại'})).getAllByRole('listitem');
 expect(o).toHaveLength(6);
 expect(o[0]).toHaveTextContent('message');expect(o[0]).toHaveTextContent('50');
 expect(o[5]).toHaveTextContent('khác (2 loại)');expect(o[5]).toHaveTextContent('6');
});

test('o_ket_noi_lay_so_dong_va_luu_su_kien',async()=>{
 giaApi();const a=render(<App/>);
 expect(await screen.findByText('Đã ghi 10 sự kiện vào autozalo.db')).toBeInTheDocument();
 expect(screen.queryByText(/Đang tắt lưu sự kiện/)).toBeNull();a.unmount();
 giaApi({autozalo_thong_ke:{...TK_MAU,luu_su_kien:false}});render(<App/>);
 expect(await screen.findByText('Đang tắt lưu sự kiện — mở trong Cài đặt')).toBeInTheDocument();
});

test('lam_moi_60_giay_va_khi_co_tin_moi',async()=>{
 vi.useFakeTimers({toFake:['setTimeout','clearTimeout','setInterval','clearInterval']});
 const goi=giaApi();const dem=()=>goi.filter(g=>g.ten==='autozalo_thong_ke').length;
 function Thu({n}:{n:number}){useThongKe(n);return null}
 const {rerender}=render(<Thu n={0}/>);await act(async()=>{await vi.advanceTimersByTimeAsync(0)});expect(dem()).toBe(1);
 rerender(<Thu n={1}/>);rerender(<Thu n={2}/>);
 await act(async()=>{await vi.advanceTimersByTimeAsync(5000)});expect(dem()).toBe(2);
 await act(async()=>{await vi.advanceTimersByTimeAsync(60000)});expect(dem()).toBe(3);
});

test('poll_co_tin_nhan_hay_dong_cai_dat_thi_doc_lai',async()=>{
 vi.useFakeTimers({toFake:['setTimeout','clearTimeout','setInterval','clearInterval']});
 const tin={so:1,loai:'message',luc:1,thread_id:'1002',thread_type:'Group',tu_uid:'7',tom_tat:'x',du_lieu:{}};
 let ev:unknown[]=[];
 const goi=giaApi({autozalo_poll:()=>{const e=ev;ev=[];return {events:e,next:0,trang_thai:'dang_nghe'}}});
 const dem=()=>goi.filter(g=>g.ten==='autozalo_thong_ke').length;
 const qua=async(ms:number)=>{await act(async()=>{await vi.advanceTimersByTimeAsync(ms)})};
 render(<App/>);await qua(0);expect(dem()).toBe(1);
 ev=[{...tin,so:2,loai:'typing'}];await qua(400);await qua(5000);expect(dem()).toBe(1); // chỉ có typing: không đọc lại
 ev=[{...tin,so:3}];await qua(400);await qua(5000);expect(dem()).toBe(2); // có tin nhắn: đọc lại trong 5 s
 fireEvent.click(screen.getByRole('button',{name:'Cài đặt'}));await qua(0);
 fireEvent.click(within(screen.getByRole('dialog',{name:'Cài đặt AutoZalo'})).getByRole('button',{name:'Đóng'}));
 await qua(5000);expect(dem()).toBe(3); // đóng Cài đặt (có thể vừa đổi Lưu sự kiện): đọc lại
});

test('luoi_hai_o_so_khong_trung_lop_voi_o_nhap_so_cua_cai_dat',async()=>{
 // lớp .o-so là ô nhập số của Cài đặt (rộng 110px): lưới hai ô số của dashboard không được dùng chung lớp nào với nó
 giaApi();render(<App/>);
 const luoi=(await screen.findByRole('region',{name:'Tin hôm nay'})).parentElement!;
 fireEvent.click(screen.getByRole('button',{name:'Cài đặt'}));
 const o=await within(await screen.findByRole('dialog',{name:'Cài đặt AutoZalo'})).findByRole('spinbutton',{name:/mỗi giây/});
 expect([...luoi.classList].filter(c=>o.classList.contains(c))).toEqual([]);
});
