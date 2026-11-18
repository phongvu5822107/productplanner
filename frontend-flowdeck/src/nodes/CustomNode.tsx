import type { NodeProps } from "reactflow";
import type { NodeData } from "../services/types";
import React, { memo, useState } from "react";
import { Handle, Position } from "reactflow";
import { NODE_DEFS } from "./nodeTypes";
import { OP_LABELS, OPS_HIDE_B } from "../lib/conditionOps";

// A single visual node on the canvas. Shows icon, label, a short config preview,
// reflects execution status, and exposes a hover toolbar (run/edit/duplicate/delete).
// The toolbar actions are passed in via data.__actions (set in App.jsx) so the
// node stays a pure presentational component.
function CustomNode({ id, data, selected }: NodeProps<NodeData>) {
  const supported = !!NODE_DEFS[data.type];
  const def = NODE_DEFS[data.type];
  const status = data.status || "idle";
  const accent = def?.color || "#ef4444";
  const actions = data.__actions || {};

  // Feature 3: node dùng chung tài nguyên -> tô màu nhóm + số thứ tự chạy.
  const resourceColor = data.__resourceColor;
  const orderIndex = data.__orderIndex;

  const statusClass = `fd-node fd-status-${status}${selected ? " fd-selected" : ""}${resourceColor ? " fd-node-resourced" : ""}`;
  const preview = supported ? buildPreview(data) : "Không còn hỗ trợ";
  const hasOutput = typeof data.output === "string" && data.output.length > 0;
  const [showOutput, setShowOutput] = useState(false);

  const stop = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <div className={statusClass} style={{ "--accent": accent, ...(resourceColor ? { "--res": resourceColor } : {}) }}>
      {/* Hover toolbar */}
      <div className="fd-node-toolbar" onClick={stop}>
        {supported && def?.runnable !== false && (
          <button className="fd-nodebtn" title="Chạy riêng node này"
            onClick={(e) => { stop(e); actions.run && actions.run(id); }}>▶</button>
        )}
        {supported && <><button className="fd-nodebtn" title="Sửa"
          onClick={(e) => { stop(e); actions.edit && actions.edit(id); }}>✎</button>
        <button className="fd-nodebtn" title="Nhân bản"
          onClick={(e) => { stop(e); actions.duplicate && actions.duplicate(id); }}>⧉</button></>}
        <button className="fd-nodebtn fd-nodebtn-danger" title="Xóa"
          onClick={(e) => { stop(e); actions.remove && actions.remove(id); }}>🗑</button>
      </div>

      {(def?.inputs ?? 0) > 0 && (
        <Handle type="target" position={Position.Left} className="fd-handle" />
      )}

      <div className="fd-node-head">
        <span className="fd-node-icon" style={{ background: accent }}>{def?.icon}</span>
        <span className="fd-node-title">{data.label || def?.label}</span>
        {(orderIndex != null || resourceColor) && (
          <span
            className={`fd-node-order${resourceColor ? " fd-node-res" : ""}`}
            title={
              (orderIndex != null ? `Thứ tự chạy dự đoán: bước ${orderIndex}` : "Thuộc nhóm dùng chung tài nguyên") +
              (resourceColor
                ? `\nDùng chung tài nguyên${data.__resourceKey ? ": " + data.__resourceKey : ""}`
                : "")
            }
          >
            {orderIndex != null ? `#${orderIndex}` : "◆"}
          </span>
        )}
        <span className={`fd-dot fd-dot-${status}`} />
      </div>

      {preview && <div className="fd-node-body">{preview}</div>}

      {hasOutput && (
        <>
          {/* Thẻ kết quả NỔI lên trên node để tạo hiệu ứng phân tầng */}
          {showOutput && (
            <div className="fd-node-output-card" onClick={stop}>
              <div className="fd-node-output-card-head">
                <span className="fd-node-output-label">⬡ Kết quả</span>
                <button
                  className="fd-node-output-close"
                  title="Ẩn kết quả"
                  onClick={(e) => { stop(e); setShowOutput(false); }}
                >✕</button>
              </div>
              <div className="fd-node-output-text">{oneLine(data.output)}</div>
            </div>
          )}

          {/* Nút bật/tắt nằm gọn dưới node, mặc định kết quả ẩn */}
          <button
            className={`fd-node-output-toggle${showOutput ? " open" : ""}`}
            title={showOutput ? "Ẩn kết quả" : "Xem kết quả"}
            onClick={(e) => { stop(e); setShowOutput((v) => !v); }}
          >
            <span className="fd-node-output-toggle-dot" />
            <span className="fd-node-output-toggle-label">Kết quả</span>
            <span className="fd-node-output-toggle-caret">{showOutput ? "▴" : "▾"}</span>
          </button>
        </>
      )}

      {data.type === "condition" ? (
        <>
          <Handle id="true" type="source" position={Position.Right} style={{ top: "38%" }} className="fd-handle fd-handle-true" />
          <Handle id="false" type="source" position={Position.Right} style={{ top: "72%" }} className="fd-handle fd-handle-false" />
          <span className="fd-branch-label fd-branch-true">TRUE</span>
          <span className="fd-branch-label fd-branch-false">FALSE</span>
        </>
      ) : (
        (def?.outputs ?? 0) > 0 && <Handle type="source" position={Position.Right} className="fd-handle" />
      )}
    </div>
  );
}

function buildPreview(data: NodeData) {
  const c = data.config || {};
  switch (data.type) {
    case "python":
      return c.scriptPath ? truncate(c.scriptPath) : "Chưa chọn file .py";
    case "ahk":
      return c.scriptPath ? truncate(c.scriptPath) : "Chưa chọn file .ahk";
    case "app":
      return c.command ? truncate(c.command) : "Chưa nhập lệnh";
    case "claude":
      return c.prompt ? truncate(c.prompt) : "Chưa nhập prompt Claude";
    case "delay":
      return `${c.ms || 0} ms`;
    case "condition": {
      if (!c.op) return String(c.expression || "—"); // node đời cũ chưa migrate
      const label = OP_LABELS[String(c.op)] || c.op;
      const b = OPS_HIDE_B.has(String(c.op)) ? "" : ` "${c.right ?? ""}"`;
      const text = `${c.left || "{{prev}}"} ${label}${b}`;
      // Cắt phần ĐUÔI (khác truncate ở trên, vốn giữ đuôi cho đường dẫn file):
      // ở đây vế A đứng đầu mới là thứ cần nhìn thấy.
      return text.length > 40 ? text.slice(0, 40) + "…" : text;
    }
    case "notify": {
      const ch = [];
      if (c.inApp) ch.push("app");
      if (c.toast) ch.push("toast");
      if (c.email) ch.push("email");
      return ch.length ? ch.join(" · ") : "Chưa bật kênh nào";
    }
    case "schedule":
      return data.__scheduleName ? `Lịch: ${data.__scheduleName}` : "Chưa chọn lịch";
    default:
      return null;
  }
}

function truncate(value: unknown, n = 34) {
  const s=String(value ?? "");
  if (!s) return s;
  return s.length > n ? "…" + s.slice(-n) : s;
}

// Collapse multiline output to a single readable line for the canvas chip.
function oneLine(s: unknown) {
  return String(s).replace(/\s+/g, " ").trim();
}

export default memo(CustomNode);
