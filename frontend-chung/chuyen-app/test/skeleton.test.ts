import {test,expect,vi,afterEach} from 'vitest';
import {chuanHoa,doSkeleton,macDinh,docMau,luuSkeleton,docSkeleton,KHOA_SKELETON,nenHienTai} from '../skeleton';
import type {Khoi} from '../kieu';

afterEach(()=>{vi.restoreAllMocks();document.body.innerHTML='';localStorage.clear();
 document.documentElement.removeAttribute('data-theme');document.documentElement.removeAttribute('style');
 delete (window as {__ppSettings?:unknown}).__ppSettings});

const K=(x:number,y:number,w:number,h:number):Khoi=>({x,y,w,h,r:10,trong:false,o:1});
/** Phần tử có rect giả (px) trong cửa sổ 1280×800. */
function el(html:string,rect:[number,number,number,number],cha:Element=document.body){
 const t=document.createElement('template');t.innerHTML=html.trim();const e=t.content.firstElementChild as HTMLElement;cha.append(e);
 const [left,top,width,height]=rect;
 vi.spyOn(e,'getBoundingClientRect').mockReturnValue({left,top,width,height,right:left+width,bottom:top+height,x:left,y:top,toJSON(){}} as DOMRect);
 return e;
}

test('chuan_hoa_dem_den_20_o_tam_khoi_2',()=>{
 const ds=chuanHoa([K(0,0,100,8),K(1,1,1,1),K(20,10,60,80)]);
 expect(ds).toHaveLength(20);expect(ds[3]).toMatchObject({x:50,y:50,w:0,h:0,o:0});
});
test('do_theo_vai_tro',()=>{
 el('<header data-vfx-khoi="0"></header>',[0,0,1280,64]);
 const ds=doSkeleton(document,1280,800);
 expect(ds).toHaveLength(20);expect(ds[0]).toMatchObject({x:0,y:0,w:100,h:8,o:1,trong:false});expect(ds[1]!.o).toBe(0);
});
test('khoi_con_lay_n_con_dau_dang_thay',()=>{
 const cha=el('<section data-vfx-khoi-con="3"></section>',[0,0,1280,800]);
 const con=[[0,0,128,80],[0,0,0,0],[0,80,128,80],[0,160,128,80],[0,240,128,80]].map(r=>el('<div></div>',r as [number,number,number,number],cha));
 expect(con).toHaveLength(5);
 const ds=doSkeleton(document,1280,800);
 expect(ds[6]).toMatchObject({y:0,trong:true,o:1});expect(ds[7]).toMatchObject({y:10});expect(ds[8]).toMatchObject({y:20});expect(ds[9]!.o).toBe(0);
});
test('bo_con_aria_hidden',()=>{
 const cha=el('<section data-vfx-khoi-con="2"></section>',[0,0,1280,800]);
 el('<i aria-hidden="true"></i>',[0,0,100,100],cha);el('<div></div>',[0,400,128,80],cha);
 expect(doSkeleton(document,1280,800)[6]).toMatchObject({y:50,o:1});
});
test('bo_phan_tu_ngoai_khung_nhin',()=>{
 el('<div data-vfx-khoi="trong"></div>',[1300,0,100,100]);
 expect(doSkeleton(document,1280,800)[6]!.o).toBe(0);
});
test('bo_tron_999',()=>{
 el('<div data-vfx-khoi="trong" style="border-radius:50%"></div>',[100,100,100,100]);
 el('<div data-vfx-khoi="trong" data-vfx-tron></div>',[300,100,100,40]);
 el('<div data-vfx-khoi="trong" style="border-radius:12px"></div>',[500,100,100,40]);
 const ds=doSkeleton(document,1280,800);
 expect(ds[6]!.r).toBe(999);expect(ds[7]!.r).toBe(999);expect(ds[8]!.r).toBe(12);
});
test('mac_dinh_ba_app',()=>{
 expect(macDinh('planner')[2]).toMatchObject({x:21,y:11,w:58,h:74});
 expect(macDinh('autozalo')[8]!.r).toBe(999);
 for(const a of ['planner','flowdeck','autozalo'] as const)expect(macDinh(a)).toHaveLength(20);
});
const mau={nen:'#101010',khoi:'#202020',khoiTrong:'#303030'};
test('luu_doc_hai_chieu',()=>{const b={khoi:macDinh('flowdeck'),mau};luuSkeleton('flowdeck',b);expect(docSkeleton('flowdeck')).toEqual(b)});
test('json_hong_tra_null',()=>{localStorage.setItem(KHOA_SKELETON+'planner','{');expect(docSkeleton('planner')).toBeNull()});
test('ban_luu_thieu_khoi_tra_null',()=>{localStorage.setItem(KHOA_SKELETON+'planner',JSON.stringify({mau}));expect(docSkeleton('planner')).toBeNull()});
test('setItem_nem_loi_khong_nem',()=>{vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('day')});expect(()=>luuSkeleton('planner',{khoi:[],mau})).not.toThrow()});
test('doc_mau_tu_bien_css',()=>{document.documentElement.style.setProperty('--vfx-nen','#101010');expect(docMau(document.documentElement).nen).toBe('#101010')});
test('mau_mac_dinh_theo_nen',()=>{
 document.documentElement.setAttribute('data-theme','dark');expect(docMau(document.documentElement)).toEqual({nen:'#14161a',khoi:'#262b33',khoiTrong:'#333a44'});
 document.documentElement.setAttribute('data-theme','light');expect(docMau(document.documentElement)).toEqual({nen:'#eceef2',khoi:'#dfe3e8',khoiTrong:'#cbd1d9'});
});
test('nen_hien_tai_truoc_khi_app_dat_data_theme',()=>{
 (window as {__ppSettings?:unknown}).__ppSettings={'ui.theme':'dark'};expect(nenHienTai('planner')).toBe('dark');
 delete (window as {__ppSettings?:unknown}).__ppSettings;expect(nenHienTai('flowdeck')).toBe('dark');
 localStorage.setItem('fd_theme','light');expect(nenHienTai('flowdeck')).toBe('light');
});
test('khoi_bo_khong_gop_khoi_trong_con_vung_tinh_van_gop',()=>{
 document.body.innerHTML='<div data-vfx-khoi-bo><section data-vfx-khoi-con="2"><p>a</p><p>b</p></section></div><div data-vfx-tinh><table><tbody data-vfx-khoi-con="2"><tr><td>c</td></tr></tbody></table></div>';
 for(const e of Array.from(document.querySelectorAll('section,p,tbody,tr')))(e as HTMLElement).getBoundingClientRect=()=>({left:10,top:10,width:40,height:20,right:50,bottom:30,x:10,y:10,toJSON(){}}) as DOMRect;
 const ds=doSkeleton(document,1000,800).filter(k=>k.o>0&&k.trong);
 expect(ds).toHaveLength(1);
});
