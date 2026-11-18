import type {Notification} from "../services/types";
import React from "react";

// Stacked in-app notification banners (from notify nodes with "Hiện trong app").
export default function InAppToasts({ toasts, onDismiss }: {toasts:(Notification&{id:string})[];onDismiss:(id:string)=>void}) {
  if (!toasts.length) return null;
  return (
    <div className="fd-inapp-stack">
      {toasts.map((t) => (
        <div key={t.id} className={`fd-inapp-toast fd-inapp-${t.level || "info"}`}>
          <div className="fd-inapp-icon">🔔</div>
          <div className="fd-inapp-text">
            <div className="fd-inapp-title">{t.title}</div>
            {t.message && <div className="fd-inapp-msg">{t.message}</div>}
          </div>
          <button className="fd-inapp-close" onClick={() => onDismiss(t.id)}>✕</button>
        </div>
      ))}
    </div>
  );
}
