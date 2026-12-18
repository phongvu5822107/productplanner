import React, { useState } from "react";
import { categories, NODE_DEFS } from "../nodes/nodeTypes";

export default function Palette() {
  const cats = categories();
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData("application/flowdeck-node", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <aside className="fd-palette" data-vfx-khoi="1" data-vfx-khoi-con="3">
      <div className="fd-palette-title">Kéo node vào canvas</div>
      {Object.entries(cats).map(([cat, defs]) => (
        <div key={cat} className="fd-palette-group">
          <div className="fd-palette-cat">{cat}</div>
          {defs.map((def) => (
            <div
              key={def.type}
              className="fd-palette-item"
              draggable
              onDragStart={(e) => onDragStart(e, def.type)}
              style={{ "--accent": def.color }}
              title={def.description}
            >
              <span className="fd-palette-icon" style={{ background: def.color }}>{def.icon}</span>
              <span className="fd-palette-label">{def.label}</span>
            </div>
          ))}
        </div>
      ))}

    </aside>
  );
}
