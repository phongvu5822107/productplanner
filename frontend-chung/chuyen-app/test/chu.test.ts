import {test,expect,vi,afterEach} from 'vitest';
import {tachSo,soTai,ngayTai,maVaoTai,maRaTai,BANG_MA,chayChu,KIEU_SO} from '../chu';

afterEach(()=>{vi.restoreAllMocks();document.body.innerHTML=''});

test('tach_so_vi',()=>{expect(tachSo('18.452.300.000')).toEqual({truoc:'',so:18452300000,thapPhan:0,sau:''});expect(tachSo('12,4')).toMatchObject({so:12.4,thapPhan:1});expect(tachSo('45%')).toMatchObject({so:45,sau:'%'});expect(tachSo('−3 ₫')).toMatchObject({truoc:'−',so:3,sau:' ₫'});expect(tachSo('—')).toBeNull()});
test('so_tai',()=>{expect(soTai('18.452.300.000',0)).toBe('0');expect(soTai('18.452.300.000',1)).toBe('18.452.300.000');expect(soTai('12,4',.5)).toBe('6,2');expect(soTai('45%',1)).toBe('45%')});
test('ngay_tai',()=>{expect(ngayTai('17/12/2026 08:31',0)).toBe('00/00/0000 00:00');expect(ngayTai('17/12/2026 08:31',1)).toBe('17/12/2026 08:31');expect(ngayTai('3 phút trước',0)).toBe('0 phút trước')});
test('ma_vao_chot_trai_sang_phai',()=>{const r=()=>0;expect(maVaoTai('TGB1-63 3P 32A',0,r)).toBe('AAAA-AA AA AAA');expect(maVaoTai('TGB1-63 3P 32A',.25,r)).toBe('TGBA-AA AA AAA');expect(maVaoTai('TGB1-63 3P 32A',1,r)).toBe('TGB1-63 3P 32A')});
test('ma_ra_dao_phai_sang_trai',()=>{expect(maRaTai('TGB1-63 3P 32A',.25,()=>0)).toBe('TGB1-63 3P AAA')});
test('bang_ma_bo_I_O',()=>{expect(BANG_MA).toBe('ABCDEFGHJKLMNPQRSTUVWXYZ0123456789')});

/** Phần tử có rect giả (px); cửa sổ jsdom 1024 × 768. */
function el(html:string,rect:[number,number,number,number]=[10,10,50,20],cha:Element=document.body){
 const t=document.createElement('template');t.innerHTML=html.trim();const e=t.content.firstElementChild as HTMLElement;cha.append(e);
 const [left,top,width,height]=rect;
 vi.spyOn(e,'getBoundingClientRect').mockReturnValue({left,top,width,height,right:left+width,bottom:top+height,x:left,y:top,toJSON(){}} as DOMRect);
 return e;
}
/** Đồng hồ và khung hình gọi tay. */
function khung(){const q:FrameRequestCallback[]=[];const o={t:0,khung:(cb:FrameRequestCallback)=>{q.push(cb);return q.length},
 chay(t:number){o.t=t;for(const cb of q.splice(0))cb(t)}};return o}

test('chay_so_tu_0_den_goc',()=>{
 const b=el('<b data-vfx="so">1.000</b>'),f=khung();
 chayChu(document,'vao',0,1000,{bayGio:()=>f.t,khung:f.khung});
 expect(b.textContent).toBe('0');f.chay(500);expect(b.textContent).toBe(soTai('1.000',1-(.5)**3));f.chay(1000);expect(b.textContent).toBe('1.000');
});
test('react_doi_chu_giua_chung_thi_dung',()=>{
 const b=el('<b data-vfx="so">1.000</b>'),f=khung();
 chayChu(document,'vao',0,1000,{bayGio:()=>f.t,khung:f.khung});
 f.chay(500);b.firstChild!.nodeValue='2.000';f.chay(700);expect(b.textContent).toBe('2.000');f.chay(1000);expect(b.textContent).toBe('2.000');
});
test('bo_qua_tinh_input_long_nhau_va_gach',()=>{
 const tinh=el('<div data-vfx-tinh><b data-vfx="so">5</b></div>');const trongTinh=tinh.querySelector('b')!;
 vi.spyOn(trongTinh,'getBoundingClientRect').mockReturnValue({left:10,top:10,width:50,height:20,right:60,bottom:30,x:10,y:10,toJSON(){}} as DOMRect);
 const inp=el('<input data-vfx="so" value="5">') as HTMLInputElement,longNhau=el('<b data-vfx="so">1.234<small>₫</small></b>'),gach=el('<b data-vfx="so">—</b>');
 const f=khung();chayChu(document,'vao',0,1000,{bayGio:()=>f.t,khung:f.khung});
 for(const t of [0,500,1000]){f.chay(t);expect(trongTinh.textContent).toBe('5');expect(inp.value).toBe('5');expect(longNhau.textContent).toBe('1.234₫');expect(gach.textContent).toBe('—')}
});
test('huong_ra_chi_dao_ma',()=>{
 const so=el('<b data-vfx="so">1.000</b>'),ma=el('<span data-vfx="ma">TGB1-63 3P 32A</span>'),f=khung();
 chayChu(document,'ra',0,600,{bayGio:()=>f.t,khung:f.khung,r:()=>0});
 f.chay(300);expect(so.textContent).toBe('1.000');expect(ma.textContent).not.toBe('TGB1-63 3P 32A');
 f.chay(600);expect(ma.textContent).toBe('AAAA-AA AA AAA');
});
test('ngoai_khung_nhin_dung_yen',()=>{
 const b=el('<b data-vfx="so">1.000</b>',[10,900,50,20]),f=khung();
 chayChu(document,'vao',0,1000,{bayGio:()=>f.t,khung:f.khung});f.chay(500);expect(b.textContent).toBe('1.000');
});
test('ngay_va_ma_vao_chot_dung_chu_goc',()=>{
 const d=el('<time data-vfx="ngay">17/12/2026 08:31</time>'),m=el('<span data-vfx="ma">TGB1-63</span>'),f=khung();
 chayChu(document,'vao',0,1000,{bayGio:()=>f.t,khung:f.khung,r:()=>0});
 expect(d.textContent).toBe('00/00/0000 00:00');expect(m.textContent).toBe('AAAA-AA');f.chay(1000);expect(d.textContent).toBe('17/12/2026 08:31');expect(m.textContent).toBe('TGB1-63');
});
test('huy_ra_tra_chu_goc_ke_ca_khi_xong',()=>{
 const m=el('<span data-vfx="ma">TGB1-63 3P 32A</span>'),f=khung();
 const h=chayChu(document,'ra',0,600,{bayGio:()=>f.t,khung:f.khung,r:()=>0});
 f.chay(600);expect(m.textContent).not.toBe('TGB1-63 3P 32A');
 h.huy();expect(m.textContent).toBe('TGB1-63 3P 32A');
});
test('huy_khong_de_chu_react_vua_doi',()=>{
 const m=el('<span data-vfx="ma">TGB1-63</span>'),f=khung();
 const h=chayChu(document,'ra',0,600,{bayGio:()=>f.t,khung:f.khung,r:()=>0});
 f.chay(600);m.firstChild!.nodeValue='MOI-1';h.huy();expect(m.textContent).toBe('MOI-1');
});
test('tach_so_en',()=>{
 expect(tachSo('3,163,000','en')).toMatchObject({so:3163000,thapPhan:0});expect(tachSo('1,270','en')).toMatchObject({so:1270,thapPhan:0});
 expect(tachSo('1.85 tỷ','en')).toEqual({truoc:'',so:1.85,thapPhan:2,sau:' tỷ'});expect(tachSo('88.2','en')).toMatchObject({so:88.2,thapPhan:1});
 expect(tachSo('3,163,000')).toBeNull();
});
test('so_tai_en',()=>{
 expect(soTai('3,163,000',.5,'en')).toBe('1,581,500');expect(soTai('2.40 tỷ',.5,'en')).toBe('1.20 tỷ');
 expect(soTai('1598',.5,'en')).toBe('799');expect(soTai('3,163,000',1,'en')).toBe('3,163,000');
});
test('chay_chu_kieu_en',()=>{
 const b=el('<b data-vfx="so">3,163,000</b>'),f=khung();
 chayChu(document,'vao',0,1000,{bayGio:()=>f.t,khung:f.khung,kieu:'en'});
 expect(b.textContent).toBe('0');f.chay(500);expect(b.textContent).toMatch(/^\d{1,3}(,\d{3})+$/);f.chay(1000);expect(b.textContent).toBe('3,163,000');
});
test('kieu_so_moi_app',()=>{expect(KIEU_SO).toEqual({planner:'en',flowdeck:'vi',autozalo:'vi'})});
