import type {FlowNode} from "../services/types";
export interface ResourceGroup {color:string;key:string;groupId:number}
// Tự động phát hiện các node "dùng chung tài nguyên" (Feature 3) dựa trên config
// node đọc được (cwd / scriptPath / command / url).
//
// ⚠ HẠN CHẾ: FlowDeck chỉ thấy config node, KHÔNG thấy tài nguyên nằm bên trong
// script (vd master.xlsx hard-code trong file .py). Đây là heuristic gần đúng,
// có thể gom nhầm. Chỉ những key có ≥2 node mới thành nhóm.

const PALETTE = [
  "#ef4444", "#f59e0b", "#10b981", "#3b82f6",
  "#8b5cf6", "#ec4899", "#14b8a6", "#f97316",
];

function norm(s: unknown) {
  return String(s || "").trim().toLowerCase().replace(/[\\/]+$/, "");
}

function dirname(p: unknown) {
  const s = String(p || "").replace(/[\\/]+$/, "");
  const i = Math.max(s.lastIndexOf("/"), s.lastIndexOf("\\"));
  return i > 0 ? s.slice(0, i) : "";
}

// Khóa tài nguyên của một node: ưu tiên cwd, rồi thư mục chứa script, rồi lệnh,
// rồi host của URL. Trả "" nếu không suy ra được (node sẽ không vào nhóm nào).
export function resourceKey(node?: FlowNode) {
  const c = node?.data?.config || {};
  if (c.cwd && String(c.cwd).trim()) return norm(c.cwd);
  if (c.scriptPath && String(c.scriptPath).trim()) return norm(dirname(c.scriptPath));
  if (c.command && String(c.command).trim()) return norm(c.command);
  if (c.url && String(c.url).trim()) {
    try { return "url:" + new URL(String(c.url)).host.toLowerCase(); }
    catch { return "url:" + norm(c.url); }
  }
  return "";
}

// Trả Map<nodeId, { color, key, groupId }> — chỉ gồm node thuộc nhóm ≥2 thành viên.
export function computeResourceGroups(nodes: FlowNode[] = []) {
  const keyToIds = new Map<string,string[]>();
  for (const n of nodes) {
    const k = resourceKey(n);
    if (!k) continue;
    if (!keyToIds.has(k)) keyToIds.set(k, []);
    keyToIds.get(k)!.push(n.id);
  }
  const groups = new Map<string,ResourceGroup>();
  let gi = 0;
  for (const [k, ids] of keyToIds) {
    if (ids.length < 2) continue;
    const color = PALETTE[gi % PALETTE.length]!;
    ids.forEach((id) => groups.set(id, { color, key: k, groupId: gi }));
    gi++;
  }
  return groups;
}
