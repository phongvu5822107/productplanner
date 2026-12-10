import {test,expect} from 'vitest';
import {tachThamSo,loaiO,dungThamSo} from '../lib/thamSo';
test('tach_tham_so_getUserInfo',()=>{
 expect(tachThamSo('userId: string | string[], avatarSize: AvatarSize = AvatarSize.Small')).toEqual([
  {ten:'userId',tuyChon:false,kieu:'string | string[]',macDinh:''},
  {ten:'avatarSize',tuyChon:true,kieu:'AvatarSize',macDinh:'AvatarSize.Small'},
 ]);
});
test('tach_ton_trong_ngoac_va_dau_phay_cuoi',()=>{
 expect(tachThamSo('message: MessageContent | string, threadId: string, type: ThreadType = ThreadType.User,').map(p=>p.ten))
  .toEqual(['message','threadId','type']);
 expect(tachThamSo('a?: Record<string, number>, b: { x?: number, y: [1, 2] } = {}')).toEqual([
  {ten:'a',tuyChon:true,kieu:'Record<string, number>',macDinh:''},
  {ten:'b',tuyChon:true,kieu:'{ x?: number, y: [1, 2] }',macDinh:'{}'},
 ]);
 expect(tachThamSo('')).toEqual([]);
});
test('loai_o_nhap_theo_kieu',()=>{
 expect(['boolean','ThreadType','number','string','string | string[]','AttachmentSource | AttachmentSource[]','number | number[]','string[]','ListBoardOptions','']
  .map(loaiO)).toEqual(['chon_bool','chon_thread','so','chu','chu','tep','json','json','json','chu']);
});
test('gia_tri_gui_server',()=>{
 const ps=tachThamSo('userId: string | string[], count: number = 20000, ok: boolean, type: ThreadType = ThreadType.User, options: ListBoardOptions, avatarSize: AvatarSize = AvatarSize.Small');
 expect(dungThamSo(ps,{userId:'123',count:'',avatarSize:''})).toEqual({thamSo:{userId:'123'},loi:null});
 expect(dungThamSo(ps,{userId:'["1","2"]',count:'50',ok:'true',type:'Group',options:'{"page":2}',avatarSize:'240'}))
  .toEqual({thamSo:{userId:['1','2'],count:50,ok:true,type:1,options:{page:2},avatarSize:240},loi:null});
 expect(dungThamSo(ps,{type:'User'}).thamSo).toEqual({type:0});
 expect(dungThamSo(ps,{count:'abc'}).loi).toBe('count phải là số');
 expect(dungThamSo(ps,{options:'{'}).loi).toBe('JSON của options hỏng');
});
test('tep_gui_ten_mime_base64',()=>{
 // R3: tệp vào server dạng {ten, mime, base64}; ô tệp không lưu trong form (chuỗi), lỗi tệp chặn lời gọi
 const ps=tachThamSo('avatarSource: AttachmentSource, groupId: string');
 const tep={ten:'a.png',mime:'image/png',base64:'iVBORw0KGgo='};
 expect(dungThamSo(ps,{groupId:'1'},{avatarSource:tep})).toEqual({thamSo:{avatarSource:tep,groupId:'1'},loi:null});
 expect(dungThamSo(ps,{groupId:'1'})).toEqual({thamSo:{groupId:'1'},loi:null});
 expect(dungThamSo(ps,{groupId:'1'},{avatarSource:'Tệp lon.png quá 10 MB'}).loi).toBe('Tệp lon.png quá 10 MB');
});
