import {flow} from "../services/api";
import type {NodeData,FlowNode,FlowEdge,Schedule} from "../services/types";
import type {Field} from "../nodes/nodeTypes";
interface Source {token:string;label:string;short:string}
interface Props {node:FlowNode|null;workflowActive?:boolean;allNodes?:FlowNode[];edges?:FlowEdge[];schedules?:Schedule[];onOpenSchedules:()=>void;onChange:(data:NodeData)=>void;onSetBranchOrder:(sourceId:string,ids:string[])=>void;onDelete:(id:string)=>void;onClose:()=>void}
import React, { useMemo, useState, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { NODE_DEFS } from "../nodes/nodeTypes";
import { OP_GROUPS, OP_LABELS, OPS_HIDE_B, OPS_HIDE_CASE } from "../lib/conditionOps";
import { migrateExpression } from "../lib/conditionMigrate";

// Node types whose fields can use {{...}} data placeholders.
const SUPPORTS_DATA = new Set([
  "python", "ahk", "app", "claude", "notify", "condition",
  "pp_xuat", "pp_bom", "pp_dat_hang", "pp_viec", "pp_tra",
]);

// The single "main" text field of each node that the Simple-mode data picker
// targets. Người dùng non-tech chỉ cần thao tác trên ô này; phần token thủ công
// nằm trong "Tùy chọn nâng cao".
const PRIMARY_DATA_FIELD: Record<string,string> = {
  notify: "message",
  claude: "prompt",
  python: "args",
  ahk: "args",
  app: "args",
  pp_xuat: "query", pp_bom: "file", pp_dat_hang: "text", pp_viec: "title", pp_tra: "models",
};

// Icon ⓘ + thẻ hướng dẫn NỔI (position: fixed qua portal -> không bị panel cắt).
function HelpTip({ title, help }: {title:string;help:string}) {
  const iconRef = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<{left:number;top:number;width:number;placement:string}|null>(null);

  const show = useCallback(() => {
    const el = iconRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const CARD_W = 250;
    const margin = 8;
    let left = r.right - CARD_W;
    if (left < margin) left = margin;
    if (left + CARD_W > window.innerWidth - margin) left = window.innerWidth - margin - CARD_W;
    const below = r.bottom + 220 < window.innerHeight;
    const top = below ? r.bottom + 8 : r.top - 8;
    setPos({ left, top, placement: below ? "below" : "above", width: CARD_W });
  }, []);

  const hide = useCallback(() => setPos(null), []);

  return (
    <span className="fd-help">
      <span
        ref={iconRef}
        className="fd-help-icon"
        aria-label="Hướng dẫn"
        tabIndex={0}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >ⓘ</span>
      {pos && createPortal(
        <span
          className="fd-help-card"
          role="tooltip"
          style={{
            left: pos.left,
            top: pos.placement === "above" ? undefined : pos.top,
            bottom: pos.placement === "above" ? window.innerHeight - pos.top : undefined,
            width: pos.width,
          }}
        >
          <strong className="fd-help-title">{title}</strong>
          {help.split("\n").map((line, i) => (
            <span key={i} className="fd-help-line">{line}</span>
          ))}
        </span>,
        document.body
      )}
    </span>
  );
}

function FieldLabel({ field }: {field:Field}) {
  return (
    <span className="fd-field-label">
      {field.label}
      {field.required && <span className="fd-req" title="Bắt buộc">*</span>}
      {field.help && <HelpTip title={field.label} help={field.help} />}
    </span>
  );
}

// ---- Helpers cho "nguồn dữ liệu" thân thiện ---------------------------------

// Danh sách nguồn dữ liệu user có thể chèn: kết quả node trước + các node có tên.
function buildDataSources(allNodes: FlowNode[] = [], currentId: string) {
  const sources = [
    { token: "{{prev}}", label: "Kết quả của bước ngay trước", short: "bước trước" },
  ];
  for (const n of allNodes) {
    if (!n || n.id === currentId) continue;
    const label = (n.data?.label || "").trim();
    // Chỉ những node tạo ra kết quả mới đáng để lấy.
    const def = NODE_DEFS[n.data?.type];
    const producesOutput = def && def.runnable !== false;
    if (label && producesOutput) {
      sources.push({ token: `{{${label}}}`, label: `Kết quả từ bước "${label}"`, short: label });
    }
  }
  return sources;
}

// Tách phần "lời nhắn" và "token đính kèm ở cuối" từ một giá trị field.
// Quy ước Simple mode: token nằm ở CUỐI chuỗi, ngăn bởi khoảng trắng.
function splitTrailingToken(value: unknown) {
  const str = String(value ?? "");
  const m = str.match(/^([\s\S]*?)\s*(\{\{\s*[^}]+?\s*\}\})\s*$/);
  if (m) return { text: m[1]!, token: m[2]!.replace(/\s+/g, "") };
  return { text: str, token: "" };
}

// Bảng chọn nguồn dữ liệu cho Simple mode (dropdown, không có {{}}).
function SimpleDataPicker({ value, sources, onChange }: {value:unknown;sources:Source[];onChange:(v:string)=>void}) {
  const { text, token } = splitTrailingToken(value);
  // token hiện tại có khớp nguồn nào không (đề phòng người dùng gõ tay token lạ)
  const current = sources.find((s) => s.token.toLowerCase() === token.toLowerCase());
  const selectVal = current ? current.token : (token ? "__custom__" : "");

  const onPick = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const v = e.target.value;
    if (v === "" ) { onChange(text); return; }              // không kèm gì
    if (v === "__custom__") return;                          // giữ nguyên token lạ
    const base = text.trim();
    onChange(base ? `${base} ${v}` : v);
  };

  return (
    <div className="fd-simple-data">
      <label className="fd-simple-data-label">
        <span className="fd-simple-data-icon">🔗</span> Kèm theo dữ liệu từ bước khác?
      </label>
      <select className="fd-input fd-select" value={selectVal} onChange={onPick}>
        <option value="">Không kèm gì</option>
        {sources.map((s) => (
          <option key={s.token} value={s.token}>{s.label}</option>
        ))}
        {selectVal === "__custom__" && <option value="__custom__">{token} (tùy chỉnh)</option>}
      </select>
    </div>
  );
}

// ---- UI điều kiện: "Nếu A [phép so sánh] B" --------------------------------

// Builder ghi thẳng rule có cấu trúc vào config — không còn sinh chuỗi biểu
// thức nào nữa, nên giá trị người dùng không bao giờ bị hiểu thành code.
function ConditionBuilder({ config, sources, onChange }: {config:Record<string,unknown>;sources:Source[];onChange:(p:Record<string,unknown>)=>void}) {
  const legacyExpr = !config.op && config.expression ? String(config.expression) : "";
  const migrated = legacyExpr ? migrateExpression(legacyExpr) : null;

  const rule = config.op
    ? {
        left: String(config.left ?? "{{prev}}"),
        op: String(config.op),
        right: String(config.right ?? ""),
        caseSensitive: config.caseSensitive === true,
      }
    : migrated || { left: "{{prev}}", op: "contains", right: "", caseSensitive: false };

  const update = (patch: Record<string,unknown>) => onChange({ ...rule, ...patch });

  const leftOptions = sources.map((s) => ({ token: s.token, label: s.label }));
  const leftKnown = leftOptions.find(
    (o) => o.token.toLowerCase() === String(rule.left).toLowerCase()
  );
  const hideB = OPS_HIDE_B.has(rule.op);
  const hideCase = OPS_HIDE_CASE.has(rule.op);

  return (
    <div className="fd-cond-builder">
      {legacyExpr && migrated && (
        <p className="fd-cond-migrated">
          Đã chuyển điều kiện cũ sang dạng mới — bấm 💾 Lưu để áp dụng.
        </p>
      )}
      {legacyExpr && !migrated && (
        <p className="fd-warn">
          Không đọc được biểu thức cũ (<code>{legacyExpr}</code>), hãy đặt lại điều kiện.
        </p>
      )}

      <div className="fd-cond-row">
        <span className="fd-cond-if">Nếu</span>
        <select
          className="fd-input fd-select"
          value={leftKnown ? leftKnown.token : "{{prev}}"}
          onChange={(e) => update({ left: e.target.value })}
        >
          {leftOptions.map((o) => (
            <option key={o.token} value={o.token}>{o.label}</option>
          ))}
        </select>
      </div>

      <div className="fd-cond-row">
        <select
          className="fd-input fd-select"
          value={rule.op}
          onChange={(e) => update({ op: e.target.value })}
        >
          {OP_GROUPS.map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.ops.map((op) => (
                <option key={op} value={op}>{OP_LABELS[op]}</option>
              ))}
            </optgroup>
          ))}
        </select>
        {!hideB && (
          <input
            className="fd-input"
            value={rule.right}
            placeholder="giá trị cần so… (vd: OK, 10, 2 * 5)"
            onChange={(e) => update({ right: e.target.value })}
          />
        )}
      </div>

      {!hideCase && (
        <label className="fd-cond-case">
          <input
            type="checkbox"
            checked={rule.caseSensitive}
            onChange={(e) => update({ caseSensitive: e.target.checked })}
          />
          <span>Phân biệt hoa/thường</span>
        </label>
      )}

      <p className="fd-cond-explain">
        Đúng → đi nhánh <b className="fd-cond-true">TRUE</b>, sai → nhánh{" "}
        <b className="fd-cond-false">FALSE</b>. Nếu A có nhiều dòng, chỉ cần một dòng thỏa là đúng.
      </p>
    </div>
  );
}

// ---- Chip chèn token thủ công (phần nâng cao) -------------------------------

function TokenChips({ sources, onInsert }: {sources:Source[];onInsert:(t:string)=>void}) {
  if (!sources.length) return null;
  return (
    <div className="fd-token-chips">
      <span className="fd-token-chips-title">Chèn dữ liệu:</span>
      <div className="fd-token-chip-list">
        {sources.map((s) => (
          <button
            key={s.token}
            type="button"
            className="fd-data-chip"
            draggable
            title={`Chèn ${s.token}`}
            onClick={() => onInsert(s.token)}
            onDragStart={(e) => {
              e.dataTransfer.setData("application/flowdeck-token", s.token);
              e.dataTransfer.setData("text/plain", s.token);
              e.dataTransfer.effectAllowed = "copy";
            }}
          >
            <span>{s.short}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------

export default function Inspector({node,workflowActive=false,allNodes=[],edges=[],schedules=[],onOpenSchedules,onChange,onSetBranchOrder,onDelete,onClose}: Props) {
  const [claudeCheck,setClaudeCheck]=useState('');
  const [checking,setChecking]=useState(false);
  const inputRefs = useRef<Record<string,HTMLInputElement|HTMLTextAreaElement|null>>({});
  const dataSources = useMemo(
    () => (node ? buildDataSources(allNodes, node.id) : []),
    [allNodes, node]
  );

  if (!node) {
    return (
      <aside className="fd-inspector fd-inspector-empty" data-vfx-khoi="3">
        <div className="fd-inspector-emptybox">
          <div className="fd-inspector-emptyicon">⚙</div>
          <p>Chọn một node để cấu hình</p>
        </div>
      </aside>
    );
  }

  const def = NODE_DEFS[node.data.type];
  if(!def)return <aside className="fd-inspector" data-vfx-khoi="3"><p>Không còn hỗ trợ</p><button className="fd-danger-btn" onClick={()=>onDelete(node.id)}>🗑 Xóa node</button></aside>;
  const config = node.data.config || {};
  const nodeType = node.data.type;

  const setLabel = (v: string) => onChange({ ...node.data, label: v });
  const setConfig = (key: string, value: unknown) =>
    onChange({ ...node.data, config: { ...config, [key]: value } });

  // Gộp nhiều khóa trong MỘT lần onChange. Gọi setConfig bốn lần liên tiếp sẽ
  // mất ba patch đầu vì cả bốn cùng đọc `config` cũ.
  const setConfigMany = (patch: Record<string,unknown>) =>
    onChange({ ...node.data, config: { ...config, ...patch } });

  const insertPlaceholder = (key: string, token: string) => {
    const oldValue = String(config[key] ?? "");
    const el = inputRefs.current[key];
    const start = el && typeof el.selectionStart === "number" ? el.selectionStart : oldValue.length;
    const end = el && typeof el.selectionEnd === "number" ? el.selectionEnd : start;
    const next = oldValue.slice(0, start) + token + oldValue.slice(end);
    setConfig(key, next);
    requestAnimationFrame(() => {
      const current = inputRefs.current[key];
      if (!current) return;
      const pos = start + token.length;
      current.focus();
      if (typeof current.setSelectionRange === "function") current.setSelectionRange(pos, pos);
    });
  };

  const dropPlaceholder = (key: string, e: React.DragEvent) => {
    const token = e.dataTransfer.getData("application/flowdeck-token") || e.dataTransfer.getData("text/plain");
    if (!token || !token.startsWith("{{")) return;
    e.preventDefault();
    insertPlaceholder(key, token);
  };

  const pick = async (key: string, field: Field) => {
    if (field.type === "folder") {
      const p = await flow.pickFolder();
      if (p) setConfig(key, p);
    } else {
      const p = await flow.pickFile(field.filters);
      if (p) setConfig(key, p);
    }
  };

  // Render một field theo type.
  const renderField = (field: Field, { allowTokens = false } = {}) => {
    const value = config[field.key];
    const canInsertData =
      allowTokens &&
      SUPPORTS_DATA.has(nodeType) &&
      ["text", "textarea", "file_or_text"].includes(field.type);

    if (field.type === "checkbox") {
      return (
        <label key={field.key} className="fd-field fd-field-check">
          <input
            type="checkbox"
            checked={!!value}
            onChange={(e) => setConfig(field.key, e.target.checked)}
          />
          <span className="fd-check-label">
            {field.label}
            {field.help && <HelpTip title={field.label} help={field.help} />}
          </span>
        </label>
      );
    }
    if (field.type === "segmented") {
      const cur = value ?? field.defaultValue;
      return (
        <div key={field.key} className="fd-field">
          <FieldLabel field={field} />
          <div className="fd-segmented" role="group">
            {(field.options || []).map((opt) => (
              <button
                type="button"
                key={opt.value}
                className={`fd-seg-btn${cur === opt.value ? " active" : ""}`}
                onClick={() => setConfig(field.key, opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      );
    }
    if (field.type === "textarea") {
      return (
        <label key={field.key} className="fd-field">
          <FieldLabel field={field} />
          <div className="fd-input-row fd-input-row-stack">
            <textarea
              ref={(el) => (inputRefs.current[field.key] = el)}
              className="fd-input fd-textarea"
              rows={3}
              value={String(value || "")}
              placeholder={field.placeholder}
              onChange={(e) => setConfig(field.key, e.target.value)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => dropPlaceholder(field.key, e)}
            />
          </div>
          {canInsertData && (
            <TokenChips sources={dataSources} onInsert={(t) => insertPlaceholder(field.key, t)} />
          )}
        </label>
      );
    }
    if (field.type === "select") {
      const options = field.scheduleSource
        ? [
            { value: "", label: schedules.length ? "Chọn lịch..." : "Chưa có lịch nào" },
            ...schedules.map((s) => ({ value: s.id, label: s.name || "(không tên)" })),
          ]
        : (field.options || []);
      return (
        <label key={field.key} className="fd-field">
          <FieldLabel field={field} />
          <div className="fd-input-row">
            <select
              className="fd-input fd-select"
              value={String(value ?? field.defaultValue ?? "")}
              onChange={(e) => setConfig(field.key, e.target.value)}
            >
              {options.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            {field.scheduleSource && (
              <button className="fd-pickbtn" onClick={() => onOpenSchedules && onOpenSchedules()} title="Quản lý lịch">
                ⏰
              </button>
            )}
          </div>
        </label>
      );
    }
    if (field.type === "number") {
      return (
        <label key={field.key} className="fd-field">
          <FieldLabel field={field} />
          <input
            type="number"
            className="fd-input"
            value={String(value ?? "")}
            onChange={(e) => setConfig(field.key, Number(e.target.value))}
          />
        </label>
      );
    }
    // text / file / folder / file_or_text
    const withPicker = field.type === "file" || field.type === "folder" || field.type === "file_or_text";
    return (
      <label key={field.key} className="fd-field">
        <FieldLabel field={field} />
        <div className="fd-input-row">
          <input
            ref={(el) => (inputRefs.current[field.key] = el)}
            className="fd-input"
            value={String(value || "")}
            placeholder={field.placeholder}
            onChange={(e) => setConfig(field.key, e.target.value)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => dropPlaceholder(field.key, e)}
          />
          {withPicker && (
            <button className="fd-pickbtn" onClick={() => pick(field.key, field)} title="Chọn...">
              📁
            </button>
          )}
        </div>
        {canInsertData && (
          <TokenChips sources={dataSources} onInsert={(t) => insertPlaceholder(field.key, t)} />
        )}
      </label>
    );
  };

  const mainFields = def.fields.filter((f) => !f.advanced);
  const advancedFields = def.fields.filter((f) => f.advanced);
  const primaryKey = PRIMARY_DATA_FIELD[nodeType];
  const showSimplePicker =
    SUPPORTS_DATA.has(nodeType) && nodeType !== "condition" && primaryKey && dataSources.length > 0;

  // ---- Thứ tự chạy các nhánh ra (Feature 3) ----
  const outEdges = edges
    .filter((e) => e.source === node.id)
    .map((e, i) => ({ ...e, __ord: e.data?.order != null ? Number(e.data.order) : i }))
    .sort((a, b) => a.__ord - b.__ord);
  const labelForEdge = (e: FlowEdge) => {
    const t = allNodes.find((n) => n.id === e.target);
    return (t?.data?.label || "").trim() || NODE_DEFS[t?.data?.type ?? ""]?.label || "node";
  };
  const moveBranch = (idx: number, dir: number) => {
    const arr = outEdges.map((e) => e.id);
    const j = idx + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[idx], arr[j]] = [arr[j]!, arr[idx]!];
    onSetBranchOrder && onSetBranchOrder(node.id, arr);
  };
  const showBranchOrder = nodeType !== "condition" && outEdges.length >= 2;

  return (
    <aside className="fd-inspector" data-vfx-khoi="3" data-vfx-khoi-con="2">
      <div className="fd-inspector-head" style={{ "--accent": def.color }}>
        <span className="fd-inspector-icon" style={{ background: def.color }}>{def.icon}</span>
        <span className="fd-inspector-name">{def.label}</span>
        <button className="fd-iconbtn" onClick={onClose} title="Đóng">✕</button>
      </div>
      <p className="fd-inspector-desc">{def.description}</p>

      <label className="fd-field">
        <span className="fd-field-label">Tên hiển thị</span>
        <input
          className="fd-input"
          value={node.data.label || ""}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={def.label}
        />
      </label>

      {/* Node điều kiện: dùng builder "Nếu … thì …" thay cho ô biểu thức thô */}
      {nodeType === "condition" ? (
        <div className="fd-field">
          <span className="fd-field-label">Điều kiện rẽ nhánh</span>
          <ConditionBuilder
            config={config}
            sources={dataSources}
            onChange={(rule) => setConfigMany({ ...rule, expression: undefined })}
          />
        </div>
      ) : (
        mainFields.map((f) => renderField(f, { allowTokens: false }))
      )}

      {nodeType === 'start' && !!config.onEvent && !workflowActive && <p role="status">Bật “chạy nền” trong bảng Workflow để nhận sự kiện.</p>}
      {nodeType === 'claude' && <div className="fd-field">
        <button type="button" className="fd-btn" disabled={checking} onClick={async()=>{
          setChecking(true);try{const r=await flow.checkClaude();setClaudeCheck(r.chi_tiet)}catch(e){setClaudeCheck(e instanceof Error?e.message:String(e))}finally{setChecking(false)}
        }}>{checking?'Đang kiểm tra…':'Kiểm tra'}</button>
        {claudeCheck && <span role="status">{claudeCheck}</span>}
      </div>}

      {/* Chế độ đơn giản: chọn nguồn dữ liệu bằng dropdown, không cần gõ {{}} */}
      {showSimplePicker && (
        <SimpleDataPicker
          value={config[primaryKey]}
          sources={dataSources}
          onChange={(v) => setConfig(primaryKey, v)}
        />
      )}

      {(advancedFields.length > 0 || SUPPORTS_DATA.has(nodeType)) && nodeType !== "condition" && (
        <details className="fd-advanced">
          <summary className="fd-advanced-summary">
            <span className="fd-advanced-caret">▸</span>
            Tùy chọn nâng cao{advancedFields.length ? ` (${advancedFields.length})` : ""}
          </summary>
          <div className="fd-advanced-body">
            {/* Chèn token thủ công chuyển vào đây cho dân kỹ thuật */}
            {SUPPORTS_DATA.has(nodeType) && primaryKey && (
              <div className="fd-adv-tokens">
                <p className="fd-adv-tokens-hint">
                  Chèn dữ liệu động dạng <code>{"{{...}}"}</code> vào bất kỳ ô nào bên dưới (hoặc ô chính). FlowDeck thay bằng kết quả thật khi chạy.
                </p>
                <TokenChips
                  sources={dataSources}
                  onInsert={(t) => insertPlaceholder(primaryKey, t)}
                />
              </div>
            )}
            {advancedFields.map((f) => renderField(f, { allowTokens: true }))}
          </div>
        </details>
      )}

      {showBranchOrder && (
        <div className="fd-field fd-branch-order">
          <span className="fd-field-label">
            Thứ tự chạy các nhánh ra
            <HelpTip
              title="Thứ tự nhánh"
              help={"Các nhánh đi ra từ node này chạy LẦN LƯỢT theo thứ tự dưới (trên chạy trước). Quan trọng khi các nhánh dùng chung tài nguyên.\nDùng ▲▼ để đổi thứ tự."}
            />
          </span>
          <ol className="fd-branch-list">
            {outEdges.map((e, i) => (
              <li key={e.id} className="fd-branch-item">
                <span className="fd-branch-num">{i + 1}</span>
                <span className="fd-branch-target" title={labelForEdge(e)}>{labelForEdge(e)}</span>
                <span className="fd-branch-move">
                  <button type="button" disabled={i === 0} onClick={() => moveBranch(i, -1)} title="Lên">▲</button>
                  <button type="button" disabled={i === outEdges.length - 1} onClick={() => moveBranch(i, 1)} title="Xuống">▼</button>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <button className="fd-danger-btn" onClick={() => onDelete(node.id)}>
        🗑 Xóa node
      </button>
    </aside>
  );
}
