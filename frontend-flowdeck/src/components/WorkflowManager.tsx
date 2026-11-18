import type {WorkflowSummary} from "../services/types";
import {flow} from "../services/api";
import React, { useEffect, useState } from "react";

// Manage all saved workflows: open, rename, duplicate, delete, create new,
// import/export, toggle "background active", and run in the background by id.
export default function WorkflowManager({ currentId, onOpen, onNew, onClose, onChanged, onToast }: {currentId:string;onOpen:(id:string)=>void;onNew:()=>void;onClose:()=>void;onChanged:()=>void;onToast:(m:string)=>void}) {
  const [list, setList] = useState<WorkflowSummary[]>([]);
  const [renaming, setRenaming] = useState<string|null>(null);
  const [renameText, setRenameText] = useState("");

  const refresh = () => flow.listWorkflows().then(setList);
  useEffect(() => { refresh(); }, []);

  const toast = (m: string) => onToast && onToast(m);

  const doDuplicate = async (id: string) => { await flow.duplicateWorkflow(id); await refresh(); onChanged && onChanged(); };
  const doDelete = async (id: string) => { await flow.deleteWorkflow(id); await refresh(); onChanged && onChanged(); };
  const doExport = async (id: string) => {
    const r = await flow.exportWorkflow(id);
    if (r.ok) toast("📤 Đã xuất workflow");
  };
  const doImport = async () => {
    const r = await flow.importWorkflow();
    if (r.ok) { await refresh(); onChanged && onChanged(); toast(`📥 Đã nhập "${r.name}"`); }
  };
  const toggleActive = async (w: WorkflowSummary) => {
    await flow.setWorkflowActive(w.id, !w.active);
    await refresh();
    onChanged && onChanged();
  };
  const runBg = async (id: string) => {
    await flow.runWorkflowById(id);
    toast("▶ Đang chạy nền…");
  };

  const startRename = (w: WorkflowSummary) => { setRenaming(w.id); setRenameText(w.name || ""); };
  const commitRename = async (id: string) => {
    if (renameText.trim()) {
      await flow.renameWorkflow(id, renameText.trim());
      await refresh();
      onChanged && onChanged();
    }
    setRenaming(null);
  };

  return (
    <div className="fd-modal-backdrop" onClick={onClose}>
      <div className="fd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="fd-modal-head">
          <h2>📁 Quản lý workflow</h2>
          <button className="fd-iconbtn" onClick={onClose}>✕</button>
        </div>

        <div className="fd-wfm-body">
          <div className="fd-wfm-topbtns">
            <button className="fd-primary-btn" onClick={() => { onNew(); onClose(); }}>
              ＋ Tạo mới
            </button>
            <button className="fd-btn" onClick={doImport}>📥 Nhập từ file</button>
          </div>

          <p className="fd-wfm-hint">
            🌙 Bật <strong>"Chạy nền"</strong> để workflow có thể chạy/được lên lịch kể cả khi không mở trên canvas (app cần đang bật hoặc dưới khay).
          </p>

          <div className="fd-wfm-list">
            {list.length === 0 && <p className="fd-muted">Chưa có workflow nào được lưu.</p>}
            {list.map((w) => (
              <div key={w.id} className={`fd-wfm-item ${w.id === currentId ? "current" : ""}`}>
                {renaming === w.id ? (
                  <input
                    className="fd-input"
                    autoFocus
                    value={renameText}
                    onChange={(e) => setRenameText(e.target.value)}
                    onBlur={() => commitRename(w.id)}
                    onKeyDown={(e) => e.key === "Enter" && commitRename(w.id)}
                  />
                ) : (
                  <div className="fd-wfm-info" onClick={() => { onOpen(w.id); onClose(); }}>
                    <div className="fd-wfm-name">
                      {w.name || "(không tên)"}
                      {w.id === currentId && <span className="fd-wfm-current-tag">đang mở</span>}
                      {w.active && <span className="fd-wfm-active-tag">🌙 chạy nền</span>}
                    </div>
                    <div className="fd-wfm-meta">Sửa lần cuối: {fmt(w.updated_at)}</div>
                  </div>
                )}
                <div className="fd-wfm-actions">
                  <button className="fd-mini-btn" title="Chạy nền ngay" onClick={() => runBg(w.id)}>▶</button>
                  <button
                    className={`fd-mini-btn ${w.active ? "fd-mini-on" : ""}`}
                    title={w.active ? "Tắt chạy nền" : "Bật chạy nền"}
                    onClick={() => toggleActive(w)}
                  >🌙</button>
                  <button className="fd-mini-btn" title="Đổi tên" onClick={() => startRename(w)}>✎</button>
                  <button className="fd-mini-btn" title="Nhân bản" onClick={() => doDuplicate(w.id)}>⧉</button>
                  <button className="fd-mini-btn" title="Xuất ra file" onClick={() => doExport(w.id)}>📤</button>
                  <button className="fd-mini-btn fd-mini-danger" title="Xóa" onClick={() => doDelete(w.id)}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function fmt(iso: string) {
  if (!iso) return "—";
  try { return new Date(iso).toLocaleString("vi-VN", { hour12: false }); } catch { return iso; }
}
