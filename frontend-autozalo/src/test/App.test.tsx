import {readFileSync} from 'node:fs';
import {test,expect,afterEach,vi} from 'vitest';
import {render,screen,fireEvent} from '@testing-library/react';
import App from '../App';
import {KHOA,docTrangThai,luuTrangThai} from '../services/trangThai';
import {giaApi} from './giaApi';
afterEach(()=>{vi.unstubAllGlobals()});
test('khoi_phuc_ham_dang_chon_khong_khoi_phuc_so_dien_thoai',async()=>{
 sessionStorage.setItem(KHOA,JSON.stringify({v:1,ham:'findUser',form:{phoneNumber:'0901234567',avatarSize:'120'},locSuKien:['message'],cuon:{ds:40}}));
 giaApi();render(<App/>);
 fireEvent.click(await screen.findByRole('button',{name:'Hàm zca-js'}));
 expect(await screen.findByRole('heading',{name:'findUser'})).toBeInTheDocument();
 expect(docTrangThai()).toEqual({v:1,ham:'findUser',form:{avatarSize:'120'},locSuKien:['message'],cuon:{ds:40}});
 expect(sessionStorage.getItem(KHOA)).not.toContain('0901234567');
});
test('luu_bo_truong_nhay_cam',()=>{
 luuTrangThai({v:1,ham:'sendMessage',form:{message:'xin chào',msg:'a',phoneNumber:'0901234567',phoneNumbers:'["0901"]',threadId:'123'},locSuKien:[],cuon:{}});
 const tho=sessionStorage.getItem(KHOA)??'';
 for(const bi_mat of ['xin chào','0901234567','0901','"msg"'])expect(tho).not.toContain(bi_mat);
 expect(docTrangThai()?.form).toEqual({threadId:'123'});
});
test('trang_thai_hong_thi_bat_dau_trong',async()=>{
 for(const tho of ['{','null','[]','{"v":2,"ham":"x"}','{"v":1,"ham":5,"form":{},"locSuKien":[],"cuon":{}}','{"v":1,"ham":"x","form":{"a":1},"locSuKien":[],"cuon":{}}']){
  sessionStorage.setItem(KHOA,tho);expect(docTrangThai(),tho).toBeNull();
 }
 sessionStorage.clear();giaApi();render(<App/>);fireEvent.click(await screen.findByRole('button',{name:'Hàm zca-js'}));
 expect(await screen.findByText(/Chọn một hàm ở cột trái/)).toBeInTheDocument();
});
test('nen_dat_ngay_trong_head_truoc_khung_hinh_dau',()=>{
 // Trình duyệt vẽ khung đầu khi CSS vừa về, trước bundle: thiếu script này thì nền tối chớp sáng một nhịp.
 const html=readFileSync('index.html','utf-8'),ma=/<meta name="pp-settings"[^>]*><script>([\s\S]*?)<\/script>/.exec(html)?.[1]??'';
 expect(ma).not.toBe('');expect(html.indexOf(ma)).toBeLessThan(html.indexOf('</head>'));
 const w=window as {__ppSettings?:unknown},goc=document.documentElement;
 for(const [s,ra] of [[{'ui.theme':'dark'},'dark'],[{'ui.theme':'light'},'light'],[{},'light'],[undefined,'light']] as const){w.__ppSettings=s;new Function(ma)();expect(goc.dataset.theme).toBe(ra)}
 delete w.__ppSettings;delete goc.dataset.theme;
});
