// Chạy giao diện thật trong DOM giả lập, kiểm tra hành vi mà test Python
// không với tới được: mở/đóng panel, phím tắt, lọc ô trống.
//
//   npm install jsdom
//   node tests/ui/kiem_tra_giao_dien.mjs
//
// Bộ test Python (python -m unittest discover -s tests) quét mã nguồn và bắt
// được lỗi cấu trúc. File này bắt lỗi hành vi. Cần cả hai.

import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../web');

// Dữ liệu giả lập đúng hình dạng API thật trả về
const META = {
  columns: [
    {key:'model',label:'Model',kind:'text'},{key:'brand',label:'Hãng',kind:'text'},
    {key:'category',label:'Nhóm sản phẩm',kind:'text'},{key:'series',label:'Series',kind:'text'},
    {key:'product_name',label:'Sản phẩm',kind:'text'},{key:'fob_usd',label:'FOB',kind:'num'},
    {key:'list_price',label:'Giá List',kind:'num'},{key:'note',label:'Ghi chú',kind:'text'},
  ],
  groups:[{title:'Định danh',keys:['brand','category','series','product_name','model']},
          {title:'Giá',keys:['fob_usd','list_price']},
          {title:'Mô tả',keys:['note']}],
  default_table_keys:['model','brand','category','product_name','fob_usd','list_price'],
  numeric_kinds:['int','num'],
  source_path:'C:\\X\\BU.xlsx', fts:true,
};
const ITEMS = [
  {sku_id:1,model:'BA9S-XG220',brand:'Shizuma',category:'Phụ kiện',series:'Tiếp điểm phụ',
   product_name:null,fob_usd:1.2,list_price:20000,note:null,is_present:1,extra:{}},
  {sku_id:2,model:'TGM1NE-160L',brand:'Tengen',category:'MCCB',series:'TGM1',
   product_name:'Aptomat',fob_usd:null,list_price:null,note:null,is_present:0,extra:{'Xuất xứ':'TQ'}},
  {sku_id:3,model:'SOLARPACK3P15KW',brand:'Hao Phuong',category:'Solar',series:null,
   product_name:'Bộ inverter',fob_usd:900,list_price:25000000,note:null,is_present:1,extra:{}},
];
const ROUTES = {
  meta:()=>META, status:()=>({total:2,present:1,gone:1,last_run:{started_at:'2026-08-27T13:00:00'},needs_review:0}),
  facets:()=>({brand:[{value:'Shizuma',count:1},{value:'Tengen',count:1}],category:[],series:[]}),
  search:()=>({total:ITEMS.length,items:ITEMS,limit:100,offset:0}),
  product:(p)=>({product:ITEMS.find(i=>i.sku_id===p.sku_id),
                 history:[{column_label:'Giá List',old_value:'1000.0',new_value:'20000.0',
                           change_type:'CELL_UPDATE',started_at:'2026-08-27T13:00:00'}]}),
  runs:()=>({items:[]}), run_detail:()=>({run:{},changes:[],warnings:[],schema:[]}),
};

const html = fs.readFileSync(`${ROOT}/index.html`,'utf8');
const dom = new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,url:'http://localhost/'});
const { window } = dom;
window.innerWidth = 1600;
// jsdom không cài scrollIntoView; đây là khoảng trống của môi trường test.
window.Element.prototype.scrollIntoView = function(){};
const errors = [];
window.addEventListener('error', e => errors.push(String(e.error||e.message)));
window.fetch = async (url, opt) => {
  const name = url.replace('/api/','');
  const payload = JSON.parse(opt.body||'{}');
  return { json: async () => ROUTES[name](payload) };
};
// Gộp làm một lần eval: const khai báo ở các lần eval riêng không thấy nhau,
// còn trong trình duyệt thật thì các thẻ <script> dùng chung global scope.
window.eval(['api.js','ui.js','search.js','history.js','app.js']
  .map(f => fs.readFileSync(`${ROOT}/js/${f}`,'utf8')).join('\n;\n'));

const $ = id => window.document.getElementById(id);
const css = fs.readFileSync(`${ROOT}/css/app.css`,'utf8');
const shellHas = c => $('shell').classList.contains(c);
const rows = () => window.document.querySelectorAll('#tbody tr');
const ok=[],bad=[];
const check=(name,cond)=>(cond?ok:bad).push(name);

await new Promise(r=>setTimeout(r,300));

if(errors.length){console.log('LỖI KHỞI ĐỘNG:'); errors.forEach(e=>console.log('  '+e));}
console.log('tbody rows =', rows().length, '| toast:', $('toast').textContent);

check('khởi động không lỗi JS', errors.length===0);
check('bảng render đủ 3 dòng', rows().length===3);
check('panel đóng lúc khởi động', !shellHas('with-panel'));

// 1. Mở panel bằng cách bấm dòng
rows()[0].dispatchEvent(new window.MouseEvent('click',{bubbles:true}));
await new Promise(r=>setTimeout(r,100));
check('bấm dòng → panel mở', shellHas('with-panel'));
check('panel hiện đúng model', $('panelModel').textContent==='BA9S-XG220');
check('màn rộng thì không có lớp phủ', $('scrim').hidden===true);

// 2. Đóng bằng nút ✕  ← đây là lỗi cũ
$('panelClose').dispatchEvent(new window.MouseEvent('click',{bubbles:true}));
await new Promise(r=>setTimeout(r,50));
check('nút ✕ đóng được panel', !shellHas('with-panel'));

// 3. Đóng bằng Esc
rows()[0].dispatchEvent(new window.MouseEvent('click',{bubbles:true}));
await new Promise(r=>setTimeout(r,100));
window.document.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
await new Promise(r=>setTimeout(r,50));
check('phím Esc đóng được panel', !shellHas('with-panel'));

// 4. Bấm lại đúng dòng đang mở → đóng
rows()[0].dispatchEvent(new window.MouseEvent('click',{bubbles:true}));
await new Promise(r=>setTimeout(r,100));
const opened = shellHas('with-panel');
rows()[0].dispatchEvent(new window.MouseEvent('click',{bubbles:true}));
await new Promise(r=>setTimeout(r,100));
check('bấm lại dòng đang mở → đóng', opened && !shellHas('with-panel'));

// 5. Ẩn ô trống
rows()[0].dispatchEvent(new window.MouseEvent('click',{bubbles:true}));
await new Promise(r=>setTimeout(r,100));
const withHide = $('panelFields').querySelectorAll('.kv').length;
$('chkHideEmpty').checked=false;
$('chkHideEmpty').dispatchEvent(new window.Event('change',{bubbles:true}));
const withAll = $('panelFields').querySelectorAll('.kv').length;
check(`ẩn ô trống lọc bớt dòng (${withHide} → ${withAll})`, withAll > withHide);
check('đếm số ô trống hiện ra', $('emptyCount').textContent.trim()!=='');

// 6. Bàn phím duyệt kết quả
$('chkHideEmpty').checked=true; $('chkHideEmpty').dispatchEvent(new window.Event('change'));
window.document.dispatchEvent(new window.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
await new Promise(r=>setTimeout(r,120));
check('mũi tên xuống chuyển sang dòng 2', $('panelModel').textContent==='TGM1NE-160L');

// 7. Chuyển tab thì panel không treo lại
window.document.querySelector('.tab[data-view="history"]').dispatchEvent(new window.MouseEvent('click',{bubbles:true}));
await new Promise(r=>setTimeout(r,150));
check('đổi màn hình → panel tự đóng', !shellHas('with-panel'));

// 8. Dòng đã rời khỏi Excel
window.document.querySelector('.tab[data-view="search"]').dispatchEvent(new window.MouseEvent('click',{bubbles:true}));
await new Promise(r=>setTimeout(r,50));
check('dòng đã mất có class riêng', rows()[1].classList.contains('is-gone'));
check('ô trống hiện "chưa có"', rows()[0].querySelector('td:nth-child(4)').textContent==='chưa có');
check('cột Hãng hiện huy hiệu có màu', !!rows()[0].querySelector('.tag-shizuma'));
check('hãng ngoài ba hãng chính rơi vào huy hiệu chung',
      !!rows()[2].querySelector('.tag-other'));
check('tiêu đề cột số căn phải', window.document.querySelectorAll('#thead th.is-num').length===2);
check('ô trống trong cột số vẫn căn phải',
      rows()[1].querySelectorAll('td.num').length===2);
check('không lỗi JS sau toàn bộ thao tác', errors.length===0);

console.log('\nĐẠT  ('+ok.length+')');
ok.forEach(t=>console.log('  ✓ '+t));
if(bad.length){console.log('\nHỎNG ('+bad.length+')');bad.forEach(t=>console.log('  ✗ '+t));}
if(errors.length){console.log('\nLỖI JS:');errors.forEach(e=>console.log('  '+e));}
process.exit(bad.length?1:0);
