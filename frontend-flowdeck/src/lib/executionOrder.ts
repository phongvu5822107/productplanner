import type {FlowNode,FlowEdge} from "../services/types";
// Dự đoán THỨ TỰ CHẠY của các node (Feature 3) — mô phỏng đúng cách engine đi
// đồ thị (DFS, theo edge.data.order, mỗi cạnh chỉ đi một lần), bắt đầu từ các
// node trigger/không có cạnh vào. Trả Map<nodeId, stepIndex> (1-based).
//
// ⚠ Phải khớp logic edge-order với buildGraph trong electron/main.cjs để số dự
// đoán = thứ tự chạy thật. Node condition: runtime chỉ đi 1 nhánh, nhưng ở đây
// (tĩnh) ta đi cả hai để đánh số — coi là dự đoán gần đúng.

export function computeExecutionOrder(nodes: FlowNode[] = [], edges: FlowEdge[] = []) {
  const byId: Record<string,FlowNode> = {};
  nodes.forEach((n) => (byId[n.id] = n));

  const outgoing: Record<string,{target:string;order:number}[]> = {};
  edges.forEach((e, i) => {
    if (!outgoing[e.source]) outgoing[e.source] = [];
    const order = e.data && e.data.order != null ? Number(e.data.order) : i;
    outgoing[e.source]!.push({ target: e.target, order });
  });
  Object.values(outgoing).forEach((list) => list.sort((a, b) => a.order - b.order));

  const hasIncoming = new Set(edges.map((e) => e.target));
  const starts = nodes.filter((n) => {
    const t = n.data?.type;
    if (t === "start" || t === "schedule") return true;
    return !hasIncoming.has(n.id);
  });

  const order = new Map<string,number>();
  let step = 0;
  const visitedEdge = new Set();

  function walk(id: string, depth: number) {
    if (depth > 5000) return;
    if (!byId[id]) return;
    if (!order.has(id)) order.set(id, ++step);
    for (const e of outgoing[id] || []) {
      const key = `${id}->${e.target}`;
      if (visitedEdge.has(key)) continue;
      visitedEdge.add(key);
      walk(e.target, depth + 1);
    }
  }

  starts.forEach((s) => walk(s.id, 0));

  // Vét node còn sót: đồ thị có chu trình khép kín (mọi node đều có cạnh vào)
  // thì không node nào được coi là start -> phải đánh số nốt để không có node
  // nào thiếu badge thứ tự. Đi theo thứ tự khai báo node cho ổn định.
  nodes.forEach((n) => {
    if (!order.has(n.id)) walk(n.id, 0);
  });

  return order;
}
