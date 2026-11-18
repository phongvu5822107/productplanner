import {expect,test} from 'vitest'
import {snapshotOf} from '../lib/snapshot'
import type {FlowNode,FlowEdge} from '../services/types'
const node=(extra:Partial<FlowNode>={},data:Partial<FlowNode['data']>={}):FlowNode=>({id:'a',type:'custom',position:{x:1,y:2},data:{type:'app',label:'A',config:{command:'x'},...data},...extra})
const edge:FlowEdge={id:'e',source:'a',target:'b'}
test('so_do_va_trang_thai_tam_khong_tao_buoc_hoan_tac',()=>{
  // ReactFlow đo node xong mới gắn width/height: nếu tính vào ảnh chụp thì Ctrl+Z chỉ lùi về
  // "trước khi đo", node bị đo lại và bước đó lại bị đẩy vào lịch sử — không bao giờ bỏ được node.
  const goc=snapshotOf([node()],[edge])
  expect(snapshotOf([node({width:180,height:64,positionAbsolute:{x:1,y:2},selected:true,dragging:true})],[{...edge,selected:true}])).toBe(goc)
  expect(snapshotOf([node({},{status:'running',output:'ra',__scheduleName:'L',__actions:{run:()=>{}}})],[edge])).toBe(goc)
})
test('thay_doi_that_thi_khac',()=>{
  const goc=snapshotOf([node()],[edge])
  expect(snapshotOf([node({position:{x:5,y:2}})],[edge])).not.toBe(goc)
  expect(snapshotOf([node({},{label:'B'})],[edge])).not.toBe(goc)
  expect(snapshotOf([node({},{config:{command:'y'}})],[edge])).not.toBe(goc)
  expect(snapshotOf([node()],[])).not.toBe(goc)
  expect(snapshotOf([node()],[{...edge,data:{order:1}}])).not.toBe(goc)
})
