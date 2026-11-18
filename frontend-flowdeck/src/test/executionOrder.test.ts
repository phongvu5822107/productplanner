import {expect,test} from 'vitest';
import {computeExecutionOrder} from '../lib/executionOrder';
import type {FlowNode,FlowEdge} from '../services/types';
const node=(id:string,type='app'):FlowNode=>({id,position:{x:0,y:0},data:{type,label:id,config:{}}});
const edge=(source:string,target:string,order:number):FlowEdge=>({id:`${source}-${target}`,source,target,data:{order}});
test('thu_tu_nhanh_theo_order_va_hoi_tu_khong_lap_so',()=>{
  const got=computeExecutionOrder([node('s','start'),node('a'),node('b'),node('c')],[edge('s','a',2),edge('s','b',1),edge('a','c',0),edge('b','c',0)]);
  expect([...got]).toEqual([['s',1],['b',2],['c',3],['a',4]]);
});
test('chu_trinh_va_node_roi_deu_co_so',()=>{
  expect([...computeExecutionOrder([node('a'),node('b'),node('r')],[edge('a','b',0),edge('b','a',0)])]).toEqual([['r',1],['a',2],['b',3]]);
});
test('canh_toi_node_da_xoa_khong_lam_vo_thu_tu',()=>{
  expect([...computeExecutionOrder([node('s','start')],[edge('s','missing',0)])]).toEqual([['s',1]]);
});
