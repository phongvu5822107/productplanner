import {test,expect,vi,afterEach} from 'vitest';
import {ghiNoi,docNoi,KHOA_NOI} from '../noi';
import type {BanGhiNoi} from '../kieu';

afterEach(()=>{vi.restoreAllMocks();sessionStorage.clear()});
const b:BanGhiNoi={tu:'planner',den:'flowdeck',t0:1000,khoi:[],mau:{nen:'#000',khoi:'#111',khoiTrong:'#222'}};

test('ghi_roi_doc_la_xoa',()=>{ghiNoi(b);expect(docNoi(1500)).toEqual(b);expect(sessionStorage.getItem(KHOA_NOI)).toBeNull()});
test('doc_lan_hai_tra_null',()=>{ghiNoi(b);docNoi(1500);expect(docNoi(1600)).toBeNull()});
test('qua_5000_ms_bo_qua',()=>{ghiNoi(b);expect(docNoi(6001)).toBeNull()});
test('json_hong_tra_null_khong_nem',()=>{sessionStorage.setItem(KHOA_NOI,'{');expect(docNoi(1500)).toBeNull()});
test('thieu_truong_tra_null',()=>{sessionStorage.setItem(KHOA_NOI,JSON.stringify({tu:'planner',t0:1000}));expect(docNoi(1500)).toBeNull()});
test('setItem_nem_loi_thi_bo_qua',()=>{vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('day')});expect(()=>ghiNoi(b)).not.toThrow()});
