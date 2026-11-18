// Ảnh chụp {nodes, edges} cho Hoàn tác / Làm lại và cờ "Chưa lưu".
//
// Chỉ giữ thứ người dùng đổi được. Bỏ trạng thái chạy (status, output), thứ App gắn tạm
// (__actions, __scheduleName) và số đo ReactFlow tự gắn sau khi vẽ (width, height,
// positionAbsolute, dragging, selected). Tính số đo vào thì thêm node không hoàn tác được:
// Ctrl+Z lùi về "trước khi đo", node bị đo lại và bước đó lại bị đẩy vào lịch sử.
import type { FlowEdge, FlowNode } from "../services/types";

export function snapshotOf(nodes: FlowNode[], edges: FlowEdge[]): string {
  const clean = (n: FlowNode) => ({
    ...n,
    width: undefined, height: undefined, positionAbsolute: undefined, dragging: undefined, selected: undefined,
    data: { ...n.data, status: "idle", output: undefined, __actions: undefined, __scheduleName: undefined },
  });
  const cleanEdge = (e: FlowEdge) => ({ ...e, selected: undefined });
  return JSON.stringify({ nodes: nodes.map(clean), edges: edges.map(cleanEdge) });
}
