import {test,expect} from 'vitest';
import {conLai,cheDoIn,OUT,IN,CAP,TO,MOC_OUT,MOC_IN} from '../nhip';

test('con_lai_tinh_tu_t0',()=>{expect(conLai(1000,2300)).toBe(1700)});
test('du_nhip_khi_con_tu_1550',()=>{expect(cheDoIn(1550)).toEqual({loai:'du',k:1});expect(cheDoIn(2600)).toEqual({loai:'du',k:1})});
test('rut_ngan_theo_ty_le',()=>{expect(cheDoIn(775)).toEqual({loai:'rut',k:.5});expect(cheDoIn(620).loai).toBe('rut')});
test('duoi_620_bo_canh_in',()=>{expect(cheDoIn(619)).toEqual({loai:'bo',k:0})});
test('tong_danh_dinh_3000_khi_tai_150',()=>{expect(OUT+150+IN).toBe(CAP)});
test('moc_khop_spec',()=>{expect(MOC_OUT.iconBay).toEqual([200,1000]);expect(MOC_OUT.bienDang).toEqual([800,1300]);expect(MOC_IN.chu).toEqual([550,1550]);expect(TO).toBe(5.2)});
