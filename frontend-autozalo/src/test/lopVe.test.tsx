import {test,expect} from 'vitest';
import {render,screen,waitFor} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {KhungBaLop} from '../components/KhungBaLop';

const css=()=>readFileSync(resolve(process.cwd(),'src/styles/app.css'),'utf8').replace(/\s+/g,'');

test('khong_co_webgl_thi_bo_canvas_khong_loi',async()=>{
 // jsdom không có WebGL: hai lớp vẽ tự bỏ, nội dung vẫn hiện (nền CSS của body thay chỗ lớp 1)
 render(<KhungBaLop nen="light"><p>nội dung</p></KhungBaLop>);
 expect(screen.getByText('nội dung')).toBeInTheDocument();
 await waitFor(()=>expect(document.querySelectorAll('canvas')).toHaveLength(0));
});

test('lop_kim_loai_khong_chan_bam_va_token_hai_nen',()=>{
 const c=css();
 expect(c).toMatch(/\.lop-kim-loai\{[^}]*pointer-events:none/);
 expect(c).toMatch(/:root\{[^}]*--noi-1:#eef1ed/);
 expect(c).toMatch(/\[data-theme=dark\]\{[^}]*--noi-1:#262a31/);
 expect(c).toMatch(/\.noi-dung\{[^}]*padding:36px/);
});
