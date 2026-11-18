import type {FlowNode,FlowEdge} from "../services/types";
import type {Template} from "../nodes/templates";
import {MarkerType} from "reactflow";
import React from "react";
const uuid = () => crypto.randomUUID();
import { TEMPLATES } from "../nodes/templates";

// Pick a pre-built workflow template; applying it loads fresh nodes+edges onto
// the canvas (with new unique ids).
export default function TemplatesModal({ onApply, onClose }: {onApply:(name:string,nodes:FlowNode[],edges:FlowEdge[])=>void;onClose:()=>void}) {
  const apply = (tpl: Template) => {
    const { nodes: specNodes, edges: specEdges } = tpl.build();
    const idByKey: Record<string,string> = {};
    const nodes = specNodes.map((s) => {
      const id = uuid();
      idByKey[s.key] = id;
      return {
        id,
        type: "custom",
        position: { x: s.x, y: s.y },
        data: { type: s.type, label: s.label, config: { ...s.config }, status: "idle" },
      };
    });
    const edges = specEdges.map(([from, to, sourceHandle]) => ({
      id: `e-${idByKey[from]}-${idByKey[to]}`,
      source: idByKey[from]!,
      target: idByKey[to]!,
      ...(sourceHandle ? { sourceHandle } : {}),
      animated: true,
      markerEnd: { type: MarkerType.ArrowClosed },
      style: { strokeWidth: 2 },
    }));
    onApply(tpl.name, nodes, edges);
    onClose();
  };

  return (
    <div className="fd-modal-backdrop" onClick={onClose}>
      <div className="fd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="fd-modal-head">
          <h2>✨ Thư viện mẫu</h2>
          <button className="fd-iconbtn" onClick={onClose}>✕</button>
        </div>
        <div className="fd-tpl-body">
          <p className="fd-muted" style={{ marginTop: 0 }}>
            Chọn một mẫu để tạo workflow mới. Bạn có thể sửa lại tùy ý sau khi tạo.
          </p>
          <div className="fd-tpl-grid">
            {TEMPLATES.map((t) => (
              <button key={t.id} className="fd-tpl-card" onClick={() => apply(t)}>
                <div className="fd-tpl-icon">{t.icon}</div>
                <div className="fd-tpl-name">{t.name}</div>
                <div className="fd-tpl-desc">{t.description}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
