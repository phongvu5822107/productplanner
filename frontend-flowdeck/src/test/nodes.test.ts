import {test,expect} from 'vitest';
import {NODE_DEFS,PALETTE_ORDER} from '../nodes/nodeTypes';
import {TEMPLATES} from '../nodes/templates';
test('palette_khong_co_codex_macro',()=>{
  for(const kind of ['codex','macro']) {expect(NODE_DEFS[kind]).toBeUndefined();expect(PALETTE_ORDER).not.toContain(kind);}
  expect(NODE_DEFS.notify?.fields.some(f=>f.key.startsWith('email'))).toBe(false);expect(NODE_DEFS.notify?.description).not.toMatch(/email/i);
  for(const template of TEMPLATES) for(const node of template.build().nodes) {
    expect(['codex','macro']).not.toContain(node.type);expect(node.config).not.toHaveProperty('email');
  }
});
