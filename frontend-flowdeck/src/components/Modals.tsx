export interface ConfirmProps {title?:string;message?:string;confirmLabel?:string;cancelLabel?:string;danger?:boolean;icon?:string|null;onConfirm:()=>void;onClose:()=>void}
export interface PromptProps {title?:string;label?:string;initial?:string;placeholder?:string;submitLabel?:string;onSubmit:(value:string)=>void;onClose:()=>void}
import React, { useState } from "react";

// Hộp thoại dùng chung theo phong cách FlowDeck — thay cho window.confirm /
// window.prompt gốc của trình duyệt để đồng bộ giao diện toàn app.

export function ConfirmModal({
  title = "Xác nhận",
  message = "",
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  danger = false,
  icon = null,
  onConfirm,
  onClose,
}: ConfirmProps) {
  const doConfirm = () => { onConfirm && onConfirm(); onClose && onClose(); };
  return (
    <div className="fd-modal-backdrop" onClick={onClose}>
      <div className="fd-modal fd-modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="fd-modal-head">
          <h2>{icon ? `${icon} ` : ""}{title}</h2>
          <button className="fd-iconbtn" onClick={onClose} title="Đóng">✕</button>
        </div>
        <div className="fd-modal-sm-body">
          <p className="fd-dialog-msg">{message}</p>
          <div className="fd-dialog-actions">
            <button className="fd-btn" onClick={onClose}>{cancelLabel}</button>
            <button className={danger ? "fd-btn-danger" : "fd-run-btn"} autoFocus onClick={doConfirm}>
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PromptModal({
  title = "Nhập",
  label = "",
  initial = "",
  placeholder = "",
  submitLabel = "Lưu",
  onSubmit,
  onClose,
}: PromptProps) {
  const [val, setVal] = useState(initial);
  const submit = () => {
    const v = val.trim();
    if (!v) return;
    onSubmit && onSubmit(v);
    onClose && onClose();
  };
  return (
    <div className="fd-modal-backdrop" onClick={onClose}>
      <div className="fd-modal fd-modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="fd-modal-head">
          <h2>{title}</h2>
          <button className="fd-iconbtn" onClick={onClose} title="Đóng">✕</button>
        </div>
        <div className="fd-modal-sm-body">
          {label && <span className="fd-field-label">{label}</span>}
          <input
            className="fd-input"
            autoFocus
            value={val}
            placeholder={placeholder}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
              else if (e.key === "Escape") onClose && onClose();
            }}
          />
          <div className="fd-dialog-actions">
            <button className="fd-btn" onClick={onClose}>Hủy</button>
            <button className="fd-run-btn" onClick={submit}>{submitLabel}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
