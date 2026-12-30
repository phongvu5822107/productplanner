// @vitest-environment node
// Plugin chạy trong Node (vite); esbuild từ chối TextEncoder của jsdom.
import {test,expect} from 'vitest';
import {chuyenAppHtml} from '../vite-plugin';

const HTML='<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>A</title>'
 +'<script type="module" src="./assets/a.js"></script></head><body><div id="root"></div></body></html>';
/** Nội dung các thẻ <script> nhúng thẳng, theo thứ tự trong trang. */
const maNhung=(html:string)=>[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]!);

test('chen_script_truoc_root',async()=>{
 const p=chuyenAppHtml('planner');expect(p.name).toBe('chuyen-app-html');expect(p.transformIndexHtml.order).toBe('pre');
 const ra=await p.transformIndexHtml.handler(HTML);
 const s=ra.indexOf('<script>',ra.indexOf('<body>')),r=ra.indexOf('<div id="root">');
 expect(s).toBeGreaterThan(ra.indexOf('<body>'));expect(s).toBeLessThan(r);
 const ma=maNhung(ra)[1]!;
 expect(ma).not.toContain('import ');expect(ma).toContain('"planner"');expect(ma).toContain('pp.chuyenApp.noi');expect(ma.length).toBeGreaterThan(500);
},20000);
test('canh_tai_dung_sau_charset_va_truoc_moi_the_tai_file',async()=>{
 const ra=await chuyenAppHtml('flowdeck').transformIndexHtml.handler(HTML),s=ra.indexOf('<script>');
 expect(ra.slice(0,s)).toMatch(/<meta charset="UTF-8">$/);expect(s).toBeLessThan(ra.indexOf('<script type="module"'));
 const ma=maNhung(ra);expect(ma).toHaveLength(2);
 expect(ma[0]).not.toContain('import ');expect(ma[0]).toContain('"flowdeck"');expect(ma[0]).toContain('pp.tuTaiLai.');expect(ma[0]).toContain('T\\u1EA3i l\\u1EA1i');
 // Trình duyệt chạy được nguyên khối, và thẻ của Vite chen trước </head> không rơi vào giữa script.
 expect(()=>new Function(ma[0]!)).not.toThrow();expect(ma.join('')).not.toMatch(/<\/(head|body)>/i);
},20000);
test('trang_khong_co_charset_thi_chen_ngay_sau_head',async()=>{
 const ra=await chuyenAppHtml('autozalo').transformIndexHtml.handler('<html><head><title>A</title></head><body><div id="root"></div></body></html>');
 expect(ra).toMatch(/<head><script>/);expect(maNhung(ra)).toHaveLength(2);
},20000);
