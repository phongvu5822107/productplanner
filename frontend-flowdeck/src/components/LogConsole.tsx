import type {LogLine} from "../services/types";
import React, { useEffect, useRef } from "react";

const LEVEL_CLASS = {
  info: "fd-log-info",
  out: "fd-log-out",
  err: "fd-log-err",
  error: "fd-log-error",
};

export default function LogConsole({ logs, onClear, open, onToggle }: {logs:LogLine[];onClear:()=>void;open:boolean;onToggle:()=>void}) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && endRef.current) {
      endRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs, open]);

  return (
    <div className={`fd-console ${open ? "fd-console-open" : "fd-console-closed"}`} data-vfx-khoi={open ? "4" : undefined}>
      <div className="fd-console-bar" onClick={onToggle}>
        <span className="fd-console-title">
          <span className="fd-console-led" /> Nhật ký chạy
        </span>
        <span className="fd-console-count">{logs.length}</span>
        <div className="fd-console-actions">
          <button
            className="fd-mini-btn"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
          >
            Xóa
          </button>
          <span className="fd-console-chevron">{open ? "▾" : "▴"}</span>
        </div>
      </div>
      {open && (
        <div className="fd-console-body">
          {logs.length === 0 && <div className="fd-log-empty">Chưa có nhật ký. Bấm "Chạy" để bắt đầu.</div>}
          {logs.map((l, i) => (
            <div key={i} className={`fd-log-line ${LEVEL_CLASS[l.level] || ""}`}>
              <span className="fd-log-time">{fmt(l.time)}</span>
              <span className="fd-log-msg">{l.message}</span>
            </div>
          ))}
          <div ref={endRef} />
        </div>
      )}
    </div>
  );
}

function fmt(iso?: string) {
  try {
    const d = new Date(iso ?? "");
    return d.toLocaleTimeString("vi-VN", { hour12: false });
  } catch {
    return "";
  }
}
