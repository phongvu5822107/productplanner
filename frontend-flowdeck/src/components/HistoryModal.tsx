import type {RunSummary,LogLine} from "../services/types";
import {flow} from "../services/api";
import React, { useEffect, useState } from "react";

// Browse past runs and open any run to read its full captured log.
export default function HistoryModal({ onClose }: {onClose:()=>void}) {
  const [list, setList] = useState<RunSummary[]>([]);
  const [selected, setSelected] = useState<string|null>(null);
  const [detail, setDetail] = useState<(RunSummary & {logs:LogLine[]})|null>(null);

  const refresh = () => flow.listHistory().then(setList);

  useEffect(() => {
    refresh();
    const off = flow.onHistoryNew(() => refresh());
    return () => off && off();
  }, []);

  const open = async (runId: string) => {
    setSelected(runId);
    const d = await flow.getHistory(runId);
    setDetail(d);
  };

  const clearAll = async () => {
    await flow.clearHistory();
    setList([]);
    setSelected(null);
    setDetail(null);
  };

  return (
    <div className="fd-modal-backdrop" onClick={onClose}>
      <div className="fd-modal fd-modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="fd-modal-head">
          <h2>🕘 Lịch sử chạy</h2>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button className="fd-mini-btn fd-mini-danger" onClick={clearAll}>Xóa tất cả</button>
            <button className="fd-iconbtn" onClick={onClose}>✕</button>
          </div>
        </div>

        <div className="fd-history-body">
          <div className="fd-history-list">
            {list.length === 0 && <p className="fd-muted">Chưa có lần chạy nào.</p>}
            {list.map((h) => (
              <div
                key={h.runId}
                className={`fd-history-item ${selected === h.runId ? "active" : ""}`}
                onClick={() => open(h.runId)}
              >
                <span className={`fd-hist-led ${h.status}`} />
                <div className="fd-hist-info">
                  <div className="fd-hist-name">{h.workflowName}</div>
                  <div className="fd-hist-meta">
                    {fmt(h.startedAt)} · {h.nodeCount} node · {h.trigger}
                  </div>
                </div>
                <span className={`fd-hist-badge ${h.status}`}>
                  {h.status === "error" ? "Lỗi" : h.status === "stopped" ? "Đã dừng" : "OK"}
                </span>
              </div>
            ))}
          </div>

          <div className="fd-history-detail">
            {!detail && <div className="fd-history-placeholder">Chọn một lần chạy để xem log đầy đủ.</div>}
            {detail && (
              <>
                <div className="fd-history-detail-head">
                  <strong>{detail.workflowName}</strong>
                  <span className="fd-hist-meta">
                    {fmt(detail.startedAt)} → {fmt(detail.finishedAt)}
                  </span>
                </div>
                <div className="fd-history-log">
                  {(detail.logs || []).map((l, i) => (
                    <div key={i} className={`fd-log-line ${levelClass(l.level)}`}>
                      <span className="fd-log-time">{time(l.time)}</span>
                      <span className="fd-log-msg">{l.message}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function levelClass(level: LogLine["level"]) {
  return { info: "fd-log-info", out: "fd-log-out", err: "fd-log-err", error: "fd-log-error" }[level] || "";
}
function fmt(iso?: string|null) {
  if (!iso) return "—";
  try { return new Date(iso ?? "").toLocaleString("vi-VN", { hour12: false }); } catch { return iso; }
}
function time(iso?: string) {
  try { return new Date(iso ?? "").toLocaleTimeString("vi-VN", { hour12: false }); } catch { return ""; }
}
