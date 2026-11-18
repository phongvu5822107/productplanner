import '@testing-library/jest-dom/vitest'
import {afterEach,vi} from 'vitest'
import {cleanup} from '@testing-library/react'
afterEach(cleanup)
class MemoryStorage implements Storage {
  private data=new Map<string,string>();
  get length(){return this.data.size}
  clear(){this.data.clear()}
  getItem(key:string){return this.data.get(key)??null}
  setItem(key:string,value:string){this.data.set(key,String(value))}
  removeItem(key:string){this.data.delete(key)}
  key(index:number){return [...this.data.keys()][index]??null}
}
// Node's storage globals shadow jsdom on Windows; keep browser storage per worker.
for(const name of ['localStorage','sessionStorage']) Object.defineProperty(globalThis,name,{value:new MemoryStorage(),configurable:true});
globalThis.ResizeObserver=class {observe(){}unobserve(){}disconnect(){}};
Object.defineProperty(HTMLElement.prototype,'offsetWidth',{get:()=>800});
Object.defineProperty(HTMLElement.prototype,'offsetHeight',{get:()=>600});
Element.prototype.scrollIntoView=vi.fn();
globalThis.DOMMatrixReadOnly=class {m22=1} as typeof DOMMatrixReadOnly;
