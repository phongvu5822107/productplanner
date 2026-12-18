// @vitest-environment node
// Plugin chạy trong Node (vite); esbuild từ chối TextEncoder của jsdom.
import {test,expect} from 'vitest';
import {chuyenAppHtml} from '../vite-plugin';

test('chen_script_truoc_root',async()=>{
 const p=chuyenAppHtml('planner');expect(p.name).toBe('chuyen-app-html');expect(p.transformIndexHtml.order).toBe('pre');
 const ra=await p.transformIndexHtml.handler('<!doctype html><html><head></head><body><div id="root"></div></body></html>');
 const s=ra.indexOf('<script>'),r=ra.indexOf('<div id="root">');
 expect(s).toBeGreaterThan(ra.indexOf('<body>'));expect(s).toBeLessThan(r);
 const ma=ra.slice(s+8,ra.indexOf('</script>'));
 expect(ma).not.toContain('import ');expect(ma).toContain('"planner"');expect(ma.length).toBeGreaterThan(500);
},20000);
