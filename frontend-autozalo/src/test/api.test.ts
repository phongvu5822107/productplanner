import {test,expect,vi,afterEach} from 'vitest';
import {az,goiApi,LoiApi} from '../services/api';
afterEach(()=>{vi.unstubAllGlobals()});
const traVe=(status:number,body:string)=>vi.stubGlobal('fetch',vi.fn(async()=>new Response(body,{status})));
const batLoi=async(p:Promise<unknown>)=>(await p.then(()=>{throw new Error('phải lỗi')},(e:unknown)=>e)) as LoiApi;
test('post_json_toi_duong_dan_tuyet_doi',async()=>{
 const f=vi.fn(async()=>new Response('{"ok":true,"ket_qua":{"so":"7161991069879535952"}}'));vi.stubGlobal('fetch',f);
 expect(await az.goi({ham:'getAllGroups',tham_so:{},id_goi:'g1'})).toEqual({ok:true,ket_qua:{so:'7161991069879535952'}});
 expect(f).toHaveBeenCalledWith('/api/autozalo_goi',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"ham":"getAllGroups","tham_so":{},"id_goi":"g1"}'});
});
test('loi_giu_khoa_cho_ms_chua_port',async()=>{
 traVe(400,'{"error":"Đang khoá: Gửi tin/file","khoa":"gui"}');
 const e1=await batLoi(goiApi('autozalo_goi'));
 expect(e1).toBeInstanceOf(LoiApi);expect([e1.message,e1.khoa,e1.status]).toEqual(['Đang khoá: Gửi tin/file','gui',400]);
 traVe(400,'{"error":"Giới hạn tần suất: chờ 800 ms","cho_ms":800}');
 expect((await batLoi(goiApi('autozalo_goi'))).cho_ms).toBe(800);
 traVe(400,'{"error":"Chưa port: getAliasList","chua_port":true}');
 expect((await batLoi(goiApi('autozalo_goi'))).chiTiet).toEqual({chua_port:true});
});
test('mang_hong_va_json_hong_thanh_loi_api',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>{throw new TypeError('Failed to fetch')}));
 expect((await batLoi(goiApi('autozalo_trang_thai'))).message).toMatch(/Không kết nối được/);
 traVe(500,'<html>');
 expect((await batLoi(goiApi('autozalo_trang_thai'))).message).toMatch(/HTTP 500/);
 traVe(403,'{}');
 expect((await batLoi(goiApi('autozalo_trang_thai'))).status).toBe(403);
});
