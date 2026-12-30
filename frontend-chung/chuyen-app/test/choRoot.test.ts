import {test,expect,vi,beforeEach,afterEach} from 'vitest';
import {khiRootCoNoiDung,rootCoNoiDung} from '../choRoot';

let khung:FrameRequestCallback[]=[];
/** Chạy hết các hàm đang chờ ở khung hình kế tiếp. */
const motKhung=()=>{const ds=khung;khung=[];ds.forEach(f=>f(0))};
/** MutationObserver báo ở microtask. */
const quaMicro=()=>Promise.resolve();
beforeEach(()=>{khung=[];vi.stubGlobal('requestAnimationFrame',(f:FrameRequestCallback)=>khung.push(f));document.body.innerHTML='<div id="root"></div>'});
afterEach(()=>{vi.unstubAllGlobals();document.body.innerHTML='';delete (document as {hidden?:unknown}).hidden});
const veApp=()=>document.getElementById('root')!.append(document.createElement('main'));

test('da_co_noi_dung_thi_goi_ngay',()=>{
 veApp();const xong=vi.fn();khiRootCoNoiDung(xong);expect(rootCoNoiDung()).toBe(true);expect(xong).toHaveBeenCalledTimes(1);
});
test('con_rong_thi_cho_phan_tu_dau_roi_them_hai_khung_hinh',async()=>{
 const xong=vi.fn();khiRootCoNoiDung(xong);expect(rootCoNoiDung()).toBe(false);
 document.body.append(document.createElement('p'));await quaMicro();motKhung();motKhung();expect(xong).not.toHaveBeenCalled();
 veApp();await quaMicro();expect(xong).not.toHaveBeenCalled();
 motKhung();expect(xong).not.toHaveBeenCalled();motKhung();expect(xong).toHaveBeenCalledTimes(1);
});
test('chua_co_the_root_van_cho_duoc',async()=>{
 // Script trong <head> gọi trước khi trình duyệt đọc tới <div id="root">.
 document.body.innerHTML='';const xong=vi.fn();khiRootCoNoiDung(xong);
 document.body.innerHTML='<div id="root"></div>';await quaMicro();veApp();await quaMicro();motKhung();motKhung();expect(xong).toHaveBeenCalledTimes(1);
});
test('huy_thi_khong_goi_nua',async()=>{
 const xong=vi.fn();const huy=khiRootCoNoiDung(xong);huy();veApp();await quaMicro();motKhung();motKhung();expect(xong).not.toHaveBeenCalled();
 document.body.innerHTML='<div id="root"></div>';const huy2=khiRootCoNoiDung(xong);veApp();await quaMicro();motKhung();huy2();motKhung();expect(xong).not.toHaveBeenCalled();
});
test('cua_so_an_khong_cho_khung_hinh',async()=>{
 // Cửa sổ ẩn không vẽ khung hình nào: requestAnimationFrame không chạy, chờ nó là chờ mãi.
 Object.defineProperty(document,'hidden',{configurable:true,value:true});
 const xong=vi.fn();khiRootCoNoiDung(xong);veApp();await quaMicro();expect(xong).toHaveBeenCalledTimes(1);
});
