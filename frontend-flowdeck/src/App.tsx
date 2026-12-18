import {flow} from "./services/api";
import {AppSwitch} from './components/AppSwitch';
import {docTrangThai,luuTrangThai} from './services/trangThai';
import {sanSang} from '@chung/chuyen-app';
import type {FlowNode,FlowEdge,NodeData,Workflow,WorkflowSummary,Schedule,LogLine,Notification} from "./services/types";
import type {ReactFlowInstance,Connection,Viewport} from "reactflow";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  useNodesInitialized,
  MarkerType,
  ReactFlowProvider,
} from "reactflow";
const uuid = (): string => crypto.randomUUID();

import CustomNode from "./nodes/CustomNode";
import { NODE_DEFS } from "./nodes/nodeTypes";
import Palette from "./components/Palette";
import Inspector from "./components/Inspector";
import LogConsole from "./components/LogConsole";
import ScheduleManager from "./components/ScheduleManager";
import HistoryModal from "./components/HistoryModal";
import WorkflowManager from "./components/WorkflowManager";
import TemplatesModal from "./components/TemplatesModal";
import InAppToasts from "./components/InAppToasts";
import { getStoredTheme, applyTheme, saveTheme } from "./theme";
import { computeExecutionOrder } from "./lib/executionOrder";
import { computeResourceGroups } from "./lib/resourceGroups";
import { snapshotOf } from "./lib/snapshot";

const nodeTypes = { custom: CustomNode };

function Editor() {
  const restored=useRef(docTrangThai());
  const restoredOnce=useRef(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const rfRef = useRef<ReactFlowInstance<NodeData,{order?:number}>|null>(null);

  const [nodes, setNodes, onNodesChange] = useNodesState<NodeData>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<{order?:number}>([]);
  const [selectedId, setSelectedId] = useState<string|null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string|null>(null);

  const [wfId, setWfId] = useState(uuid());
  const wfIdRef=useRef(wfId);wfIdRef.current=wfId;
  const [wfName, setWfName] = useState("Workflow của tôi");
  const [hasSavedWorkflow, setHasSavedWorkflow] = useState(false);
  const [savedList, setSavedList] = useState<(WorkflowSummary)[]>([]);
  const [schedules, setSchedules] = useState<(Schedule)[]>([]);

  const [logs, setLogs] = useState<(LogLine)[]>([]);
  // Nhật ký chạy mặc định ẩn; nhớ lựa chọn của người dùng qua localStorage.
  const [consoleOpen, setConsoleOpen] = useState(() => localStorage.getItem("fd_consoleOpen") === "1");
  const [running, setRunning] = useState(false);
  const [runningNodeId, setRunningNodeId] = useState<string|null>(null); // node đang chạy (Feature 3: hiệu ứng + highlight cạnh)
  const [currentRunId, setCurrentRunId] = useState<string|null>(null);
  // Ref mirror of currentRunId so the once-registered engine event handlers
  // (onStatus/onDone) never read a stale value.
  const currentRunIdRef = useRef<string|null>(null);
  useEffect(() => { currentRunIdRef.current = currentRunId; }, [currentRunId]);
  const [toast, setToast] = useState<string|null>(null);
  const [inAppToasts, setInAppToasts] = useState<(Notification&{id:string})[]>([]);

  // which modal is open: null | "schedule" | "history" | "workflows" | "settings" | "templates" | "record"
  const [modal, setModal] = useState<string|null>(null);

  // Theme sáng/tối — đọc lựa chọn đã lưu (mặc định "dark")
  const [theme, setTheme] = useState(() => getStoredTheme());

  const [saveState, setSaveState] = useState("dirty"); // saved | saving | dirty

  // ---- Panel layout: chiều rộng + thu gọn (nhớ qua localStorage) ----
  const readNum = (k: string, d: number) => { const v = Number(localStorage.getItem(k)); return v > 0 ? v : d; };
  const readBool = (k: string) => localStorage.getItem(k) === "1";
  const [paletteW, setPaletteW] = useState(() => readNum("fd_paletteW", 230));
  const [inspectorW, setInspectorW] = useState(() => readNum("fd_inspectorW", 300));
  const [paletteCollapsed, setPaletteCollapsed] = useState(() => readBool("fd_paletteCollapsed"));
  const [inspectorCollapsed, setInspectorCollapsed] = useState(() => readBool("fd_inspectorCollapsed"));

  useEffect(() => { localStorage.setItem("fd_paletteW", String(paletteW)); }, [paletteW]);
  useEffect(() => { localStorage.setItem("fd_inspectorW", String(inspectorW)); }, [inspectorW]);
  useEffect(() => { localStorage.setItem("fd_paletteCollapsed", paletteCollapsed ? "1" : "0"); }, [paletteCollapsed]);
  useEffect(() => { localStorage.setItem("fd_inspectorCollapsed", inspectorCollapsed ? "1" : "0"); }, [inspectorCollapsed]);
  useEffect(() => { localStorage.setItem("fd_consoleOpen", consoleOpen ? "1" : "0"); }, [consoleOpen]);
  useEffect(() => { applyTheme(theme); saveTheme(theme); }, [theme]);

  // Kéo thanh resizer: side = "palette" (kéo phải = rộng ra) | "inspector" (kéo trái = rộng ra)
  const startResize = useCallback((side: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = side === "palette" ? paletteW : inspectorW;
    const onMove = (ev: MouseEvent) => {
      const delta = ev.clientX - startX;
      let w = side === "palette" ? startW + delta : startW - delta;
      w = Math.max(170, Math.min(560, w));
      if (side === "palette") setPaletteW(w); else setInspectorW(w);
    };
    const onUp = () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }, [paletteW, inspectorW]);

  // ---- Undo / redo history ----
  // We keep snapshots of {nodes, edges}. `applyingHistory` guards against
  // recording the change that an undo/redo itself causes.
  const undoStack = useRef<string[]>([]);
  const redoStack = useRef<string[]>([]);
  const applyingHistory = useRef(false);
  const lastSnapshot = useRef<string|null>(null);
  const suppressNextNameDirty = useRef(false);

  const resetDocumentHistory = () => {
    undoStack.current = [];
    redoStack.current = [];
    applyingHistory.current = false;
    lastSnapshot.current = null;
  };

  // Strip volatile fields (status, injected actions, số đo của ReactFlow) so snapshots
  // compare cleanly — xem lib/snapshot.ts.
  const snapshot = useCallback(() => snapshotOf(nodes, edges), [nodes, edges]);

  // ---- live events from the engine ----
  useEffect(() => {
    const offLog = flow.onLog((payload) => {
      setLogs((prev) => [...prev.slice(-499), payload]);
    });
    const offStatus = flow.onStatus((payload) => {
      setNodes((nds) =>
        nds.map((n) => {
          if (n.id !== payload.nodeId) return n;
          const data = { ...n.data, status: payload.status };
          // Stash the node's run output so the canvas can show "what came out".
          if (payload.status === "success" && payload.output !== undefined) {
            data.output = payload.output;
          }
          if (payload.status === "error") {
            data.output = undefined;
          }
          return { ...n, data };
        })
      );
      // Note: we intentionally do NOT flip `running` here. The toolbar ▶/⏹ only
      // tracks the workflow run the user started via run(); status events from
      // cron/background/per-node runs still light up nodes but must not hijack
      // the toolbar. run() owns setRunning(true); onDone owns setRunning(false).
      if (payload.status === "running") setRunningNodeId(payload.nodeId);
    });
    const offNotify = flow.onInAppNotify((p) => {
      const id = uuid();
      setInAppToasts((prev) => [...prev, { id, ...p }]);
      setTimeout(() => setInAppToasts((prev) => prev.filter((t) => t.id !== id)), 6000);
    });
    const offDone = flow.onDone((payload) => {
      // Only reset the toolbar when the run that finished is the one we started
      // (or when we aren't tracking any run). A cron/background run finishing
      // first must not clear an in-progress manual run's Stop button.
      const cur = currentRunIdRef.current;
      if (cur && payload?.runId && payload.runId !== cur) return;
      setRunning(false);
      setCurrentRunId(null);
      currentRunIdRef.current = null;
      setRunningNodeId(null);
    });
    const offRunning=flow.onRunning(runs=>{
      const run=runs.find(r=>r.workflowId===wfIdRef.current);
      if(run){currentRunIdRef.current=run.runId;setCurrentRunId(run.runId);setRunning(true)}
    });
    return () => {
      offRunning();
      offLog && offLog();
      offStatus && offStatus();
      offNotify && offNotify();
      offDone && offDone();
    };
  }, [setNodes]);

  // ---- initial load ----
  const refreshLists = useCallback(async () => {
    const [wfs, scs] = await Promise.all([
      flow.listWorkflows(),
      flow.listSchedules(),
    ]);
    setSavedList(wfs);
    setSchedules(scs);
  }, []);

  // Hiệu ứng chuyển app: sẵn sàng khi danh sách đã về và workflow khôi phục (nếu có) đã nạp, node đã đo xong.
  const [listsReady, setListsReady] = useState(false);
  const [restoreDone, setRestoreDone] = useState(() => !restored.current?.workflowId);
  useEffect(() => { void refreshLists().finally(() => setListsReady(true)); }, [refreshLists]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  // ---- Record undo history + mark dirty when the graph changes ----
  useEffect(() => {
    const snap = snapshot();
    if (lastSnapshot.current === null) {
      lastSnapshot.current = snap; // first render, nothing to record
      return;
    }
    if (snap === lastSnapshot.current) return; // no real change
    if (applyingHistory.current) {
      // change came from an undo/redo; just update the marker
      lastSnapshot.current = snap;
      applyingHistory.current = false;
      return;
    }
    undoStack.current.push(lastSnapshot.current);
    if (undoStack.current.length > 100) undoStack.current.shift();
    redoStack.current = [];
    lastSnapshot.current = snap;
    setSaveState("dirty");
  }, [nodes, edges, snapshot]);

  const restore = (snap?: string) => {
    try {
      const { nodes: n, edges: e } = JSON.parse(snap ?? "") as {nodes:FlowNode[];edges:FlowEdge[]};
      applyingHistory.current = true;
      // Ảnh chụp không mang số đo: node đang có trên canvas giữ số đo hiện tại (khỏi nháy vì
      // bị đo lại), node được khôi phục thì ReactFlow tự đo.
      setNodes((cur) => n.map((x) => {
        const old = cur.find((c) => c.id === x.id);
        return { ...x, width: old?.width, height: old?.height, data: { ...x.data, status: "idle" } };
      }));
      setEdges(e);
      setSelectedId(null);
      setSelectedEdgeId(null);
    } catch {}
  };

  const undo = useCallback(() => {
    if (undoStack.current.length === 0) return;
    redoStack.current.push(snapshot());
    const prev = undoStack.current.pop();
    restore(prev);
  }, [snapshot]);

  const redo = useCallback(() => {
    if (redoStack.current.length === 0) return;
    undoStack.current.push(snapshot());
    const next = redoStack.current.pop();
    restore(next);
  }, [snapshot]);

  // Keyboard shortcuts: Ctrl+Z / Ctrl+Y (and Ctrl+Shift+Z) for undo/redo.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = ((e.target instanceof HTMLElement ? e.target.tagName : "") || "").toLowerCase();
      const typing = tag === "input" || tag === "textarea" || (e.target instanceof HTMLElement && e.target.isContentEditable);
      if (typing) return;
      if (e.ctrlKey && !e.shiftKey && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
      else if (e.ctrlKey && (e.key.toLowerCase() === "y" || (e.shiftKey && e.key.toLowerCase() === "z"))) { e.preventDefault(); redo(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  // ---- node actions (run / edit / duplicate / delete) ----
  // Kept in refs so the toolbar callbacks attached to node data never go stale.
  const runSingleNode = useCallback((id: string) => {
    const node=nodes.find(n=>n.id===id);if(node)void flow.runNode({...node,data:{...node.data,__actions:undefined}}).catch(e=>showToast(String(e)));
  }, [nodes]);

  const editNode = useCallback((id: string) => {
    setSelectedId(id);
    setInspectorCollapsed(false); // nút ✎ Sửa: mở bảng cấu hình một lần
  }, []);

  const deleteNode = useCallback((id: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    setSelectedId((cur) => (cur === id ? null : cur));
  }, [setNodes, setEdges]);

  const duplicateNode = useCallback((id: string) => {
    setNodes((nds) => {
      const node = nds.find((n) => n.id === id);
      if (!node) return nds;
      const copy = {
        ...node,
        id: uuid(),
        position: { x: node.position.x + 40, y: node.position.y + 40 },
        data: { ...node.data, status: "idle", config: { ...node.data.config } },
        selected: false,
      };
      return nds.concat(copy);
    });
  }, [setNodes]);

  const actions = useMemo(
    () => ({ run: runSingleNode, edit: editNode, duplicate: duplicateNode, remove: deleteNode }),
    [runSingleNode, editNode, duplicateNode, deleteNode]
  );

  // Feature 3: nhóm tài nguyên (tự động) + thứ tự chạy dự đoán.
  const resourceGroups = useMemo(() => computeResourceGroups(nodes), [nodes]);
  const execOrder = useMemo(() => computeExecutionOrder(nodes, edges), [nodes, edges]);

  // Attach actions to each node's data so CustomNode's toolbar can call them.
  const nodesForFlow = useMemo(
    () => {
      const scheduleNames = new Map(schedules.map((s) => [s.id, s.name || "(không tên)"]));
      return nodes.map((n) => {
        const scheduleId = n.data?.type === "schedule" ? n.data?.config?.scheduleId : "";
        const rg = resourceGroups.get(n.id);
        return {
          ...n,
          data: {
            ...n.data,
            __actions: actions,
            __scheduleName: scheduleId ? scheduleNames.get(String(scheduleId)) : undefined,
            // Màu nhóm: chỉ node thuộc nhóm dùng chung tài nguyên.
            __resourceColor: rg ? rg.color : undefined,
            __resourceKey: rg ? rg.key : undefined,
            // Số thứ tự chạy: gán cho MỌI node (kể cả notify/condition/delay).
            __orderIndex: execOrder.get(n.id),
          },
        };
      });
    },
    [nodes, actions, schedules, resourceGroups, execOrder]
  );

  const edgesForFlow = useMemo(
    () =>
      edges.map((e) => {
        // Feature 3: highlight cạnh đang đi vào node vừa bắt đầu chạy.
        const active = running && runningNodeId && e.target === runningNodeId;
        return {
          ...e,
          selected: e.id === selectedEdgeId,
          animated: active ? true : e.animated,
          style: {
            ...(e.style || {}),
            strokeWidth: e.id === selectedEdgeId ? 4 : active ? 4 : (e.style?.strokeWidth || 2),
            stroke: e.id === selectedEdgeId ? "#f59e0b" : active ? "#22d3ee" : e.style?.stroke,
          },
        };
      }),
    [edges, selectedEdgeId, running, runningNodeId]
  );

  // ---- drag & drop from palette ----
  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData("application/flowdeck-node");
      if (!type || !NODE_DEFS[type]) return;
      if(!rfRef.current)return;
      const position = rfRef.current.screenToFlowPosition({
        x: e.clientX,
        y: e.clientY,
      });
      const def = NODE_DEFS[type]!;
      const newNode = {
        id: uuid(),
        type: "custom",
        position,
        data: {
          type,
          label: def.label,
          config: { ...def.defaultConfig },
          status: "idle",
        },
      };
      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes]
  );

  const onConnect = useCallback(
    (params: Connection) =>
      setEdges((eds) =>
        addEdge(
          { ...params, animated: true, markerEnd: { type: MarkerType.ArrowClosed }, style: { strokeWidth: 2 } },
          eds
        )
      ),
    [setEdges]
  );

  // Feature 3: đặt lại thứ tự các nhánh ra từ một node (ghi edge.data.order).
  const setBranchOrder = useCallback((sourceId: string, orderedIds: string[]) => {
    setEdges((eds) => eds.map((e) => {
      if (e.source !== sourceId) return e;
      const idx = orderedIds.indexOf(e.id);
      return { ...e, data: { ...(e.data || {}), order: idx < 0 ? (e.data?.order ?? 0) : idx } };
    }));
  }, [setEdges]);

  const disconnectEdge = useCallback((id = selectedEdgeId) => {
    if (!id) return;
    setEdges((eds) => eds.filter((e) => e.id !== id));
    setSelectedEdgeId(null);
    showToast("Đã ngắt kết nối");
  }, [selectedEdgeId, setEdges]);

  // Mở lại bảng cấu hình MỘT LẦN (không khóa): dùng khi double-click node hoặc
  // bấm nút ✎ Sửa. User vẫn có thể tự thu gọn lại sau đó.
  const revealInspector = useCallback(() => setInspectorCollapsed(false), []);

  const onNodeClick = useCallback((_e: React.MouseEvent, node: FlowNode) => {
    // Single click: chỉ chọn node, KHÔNG đụng tới trạng thái thu gọn Inspector
    // (để user có thể thu gọn lại trong lúc vẫn đang chọn node đó).
    setSelectedId(node.id);
    setSelectedEdgeId(null);
  }, []);
  const onNodeDoubleClick = useCallback((_e: React.MouseEvent, node: FlowNode) => {
    // Double click: chọn node + mở bảng cấu hình một lần.
    setSelectedId(node.id);
    setSelectedEdgeId(null);
    revealInspector();
  }, [revealInspector]);
  const onPaneClick = useCallback(() => {
    setSelectedId(null);
    setSelectedEdgeId(null);
  }, []);
  const onEdgeClick = useCallback((_e: React.MouseEvent, edge: FlowEdge) => {
    setSelectedId(null);
    setSelectedEdgeId(edge.id);
  }, []);
  const onEdgeDoubleClick = useCallback((e: React.MouseEvent, edge: FlowEdge) => {
    e.preventDefault();
    disconnectEdge(edge.id);
  }, [disconnectEdge]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = ((e.target instanceof HTMLElement ? e.target.tagName : "") || "").toLowerCase();
      const typing = tag === "input" || tag === "textarea" || (e.target instanceof HTMLElement && e.target.isContentEditable);
      if (typing || !selectedEdgeId) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        disconnectEdge(selectedEdgeId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedEdgeId, disconnectEdge]);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedId) || null,
    [nodes, selectedId]
  );

  useEffect(() => {
    if (selectedEdgeId && !edges.some((e) => e.id === selectedEdgeId)) {
      setSelectedEdgeId(null);
    }
  }, [edges, selectedEdgeId]);

  const updateNodeData = (newData: NodeData) => {
    setNodes((nds) => nds.map((n) => (n.id === selectedId ? { ...n, data: { ...newData, __actions: undefined } } : n)));
  };

  // ---- persistence ----
  const baseWorkflow=useRef<Partial<Workflow>>({});
  const currentWorkflow = (): Workflow => {
    // `active` (chạy nền) do bảng Workflow đặt qua flow_wf_set_active. Bản nạp lúc mở có thể
    // đã cũ, nên không gửi kèm khi lưu — backend giữ giá trị đang có.
    const { active: _active, ...base } = baseWorkflow.current;
    return {
      ...base,
      viewport:rfRef.current?.getViewport() ?? baseWorkflow.current.viewport,
      id: wfId,
      name: wfName,
      nodes: nodes.map((n) => ({ ...n, data: { ...n.data, status: "idle", output: undefined, __actions: undefined, __scheduleName: undefined } })),
      edges: edges.map((e) => ({ ...e, selected: undefined })),
    };
  };

  // Keep a ref to the latest workflow so the auto-save timer reads fresh data.
  const currentWorkflowRef = useRef(currentWorkflow);
  currentWorkflowRef.current = currentWorkflow;

  const saveFlight=useRef<Promise<void>|null>(null);
  const savedSnapshot=useRef('');
  const save = async (silent = false):Promise<void> => {
    if(saveFlight.current)await saveFlight.current;
    const payload=currentWorkflowRef.current(),serial=JSON.stringify(payload);
    if(serial===savedSnapshot.current)return;
    setSaveState('saving');
    const pending=(async()=>{
      try {
        await flow.saveWorkflow(payload);savedSnapshot.current=serial;
        if(currentWorkflowRef.current().id===payload.id){
          setHasSavedWorkflow(true);setSaveState(JSON.stringify(currentWorkflowRef.current())===serial?'saved':'dirty');
        }
        await refreshLists();if(!silent)showToast('💾 Đã lưu workflow');
      }catch(e){setSaveState('error');showToast(`Không lưu được: ${String(e)}`);throw e}
    })();
    saveFlight.current=pending;
    try{await pending}finally{if(saveFlight.current===pending)saveFlight.current=null}
  };

  // ---- Auto-save: debounce a silent save ~1.2s after the last change ----
  // Only auto-save workflows that already exist on disk. A brand-new canvas or
  // freshly applied template stays a draft until the user clicks Save once;
  // otherwise every small experiment creates another same-named workflow entry.
  useEffect(() => {
    if (saveState !== "dirty") return;
    if (!hasSavedWorkflow) return;
    const t = setTimeout(() => { void save(true).catch(()=>{}); }, 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saveState, nodes, edges, wfName, hasSavedWorkflow]);

  // Mark dirty when the workflow name changes too.
  useEffect(() => {
    if (suppressNextNameDirty.current) {
      suppressNextNameDirty.current = false;
      return;
    }
    setSaveState((s) => (s === "saved" ? "dirty" : s));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wfName]);

  // Prop `fitView` của ReactFlow tự căn khung MỘT lần, lúc node đầu tiên của trang được đo
  // xong — và đè lên viewport đặt trước đó (viewport đã lưu, viewport khôi phục sau khi chuyển
  // app). Trước mốc đó thì nhớ viewport cần đặt và đặt lại ngay sau lần căn khung ấy.
  const nodesReady = useNodesInitialized();
  const autoFitDone = useRef(false);
  const pendingViewport = useRef<Viewport|null>(null);
  useEffect(() => {
    if (!nodesReady || autoFitDone.current) return;
    autoFitDone.current = true;
    const vp = pendingViewport.current;
    pendingViewport.current = null;
    if (vp) void rfRef.current?.setViewport(vp);
  }, [nodesReady]);
  const applyViewport = (vp?: Viewport | null) => {
    if (!autoFitDone.current) pendingViewport.current = vp ?? null;
    if (vp) void rfRef.current?.setViewport(vp);
  };

  const loadWorkflow = async (id: string, viewport?: Viewport) => {
    const wf = await flow.loadWorkflow(id);
    if (!wf) return;
    suppressNextNameDirty.current = true;
    resetDocumentHistory();
    baseWorkflow.current=wf;
    setWfId(wf.id ?? id);
    setWfName(wf.name);
    setHasSavedWorkflow(true);
    setNodes((wf.nodes || []).map((n) => ({ ...n, data: { ...n.data, status: "idle" } })));
    setEdges(wf.edges || []);
    setSelectedId(null);
    setSelectedEdgeId(null);
    setSaveState("saved");
    showToast(`📂 Đã mở "${wf.name}"`);
    applyViewport(viewport ?? wf.viewport);
    return wf;
  };

  const newWorkflow = () => {
    baseWorkflow.current={};
    suppressNextNameDirty.current = true;
    resetDocumentHistory();
    setWfId(`wf-${Date.now()}`);
    setWfName("Workflow mới");
    setHasSavedWorkflow(false);
    setNodes([]);
    setEdges([]);
    setSelectedId(null);
    setSelectedEdgeId(null);
    setLogs([]);
    setSaveState("dirty");
  };

  const applyTemplate = (name: string, tplNodes: FlowNode[], tplEdges: FlowEdge[]) => {
    baseWorkflow.current={};
    suppressNextNameDirty.current = true;
    resetDocumentHistory();
    setWfId(`wf-${Date.now()}`);
    setWfName(name);
    setHasSavedWorkflow(false);
    setNodes(tplNodes);
    setEdges(tplEdges);
    setSelectedId(null);
    setSelectedEdgeId(null);
    setLogs([]);
    setSaveState("dirty");
    showToast(`✨ Đã tạo từ mẫu "${name}"`);
  };

  const run = async () => {
    if (nodes.length === 0) {
      showToast("⚠ Canvas trống");
      return;
    }
    setLogs([]);
    setRunning(true);
    setRunningNodeId(null);
    setNodes((nds) => nds.map((n) => ({ ...n, data: { ...n.data, status: "idle", output: undefined } })));
    try {
      const { runId } = await flow.runWorkflow(currentWorkflow());
      currentRunIdRef.current = runId;setCurrentRunId(runId);
    }catch(e){setRunning(false);showToast(`Không chạy được: ${String(e)}`)}
  };

  const stop = async () => {
    if(currentRunId)await flow.stopWorkflow(currentRunId);
    showToast("⏹ Đang dừng…");
  };

  const saveSchedule = async (s: Schedule) => { await flow.saveSchedule(s); await refreshLists(); };
  const deleteSchedule = async (id: string) => { await flow.deleteSchedule(id); await refreshLists(); };

  useEffect(()=>{
    if(restoredOnce.current)return;restoredOnce.current=true;const state=restored.current;
    if(!state?.workflowId)return;
    void loadWorkflow(state.workflowId,state.viewport).then(present=>{
      if(!present||present.id!==state.workflowId)return;
      setSelectedId(present.nodes.some(n=>n.id===state.nodeChon)?state.nodeChon:null);
      setConsoleOpen(state.bang==='log');setInspectorCollapsed(state.bang!=='inspector');
      if(state.bang==='lich'||state.bang==='lichSu')setModal(state.bang==='lich'?'schedule':'history');
    }).catch(e=>showToast(String(e))).finally(()=>setRestoreDone(true));
  },[]);
  useEffect(()=>{
    if(listsReady&&restoreDone&&(nodesReady||nodes.length===0))sanSang();
  },[listsReady,restoreDone,nodesReady,nodes.length]);
  const truocKhiDi=async()=>{
    if(nodes.length||hasSavedWorkflow){do{await save(true)}while(JSON.stringify(currentWorkflowRef.current())!==savedSnapshot.current)}
    luuTrangThai({v:1,workflowId:hasSavedWorkflow||nodes.length?wfId:null,viewport:rfRef.current?.getViewport()??{x:0,y:0,zoom:1},nodeChon:selectedId,
      bang:modal==='schedule'?'lich':modal==='history'?'lichSu':consoleOpen?'log':!inspectorCollapsed?'inspector':null});
  };

  return (
    <div className="fd-app">
      {/* Top toolbar */}
      <header className="fd-toolbar" data-vfx-khoi="0">
        <div className="fd-brand">
          <AppSwitch hienTai="flowdeck" truocKhiDi={truocKhiDi}/>
          <span className="fd-brand-name">FlowDeck</span>
        </div>

        <input aria-label="Tên workflow" className="fd-wfname" value={wfName} onChange={(e) => setWfName(e.target.value)} data-vfx-khoi="5" />
        <span className={`fd-savestate fd-save-${saveState}`}>
          {saveState === "saving" ? "Đang lưu…" : saveState === "dirty" ? "Chưa lưu" : saveState==='error'?'Lưu lỗi':'Đã lưu'}
        </span>

        <div className="fd-toolbar-spacer" />

        <button className="fd-btn fd-btn-icon" title="Hoàn tác (Ctrl+Z)" onClick={undo}>↶</button>
        <button className="fd-btn fd-btn-icon" title="Làm lại (Ctrl+Y)" onClick={redo}>↷</button>
        <button className="fd-btn" onClick={() => setModal("templates")}>✨ Mẫu</button>
        <button className="fd-btn" onClick={() => setModal("workflows")}>📁 Workflow</button>
        <button className="fd-btn" onClick={newWorkflow}>＋ Mới</button>
        <button className="fd-btn" onClick={() => void save().catch(()=>{})}>💾 Lưu</button>
        <button className="fd-btn fd-btn-icon" title="Đổi nền sáng / tối" onClick={()=>setTheme(t=>t==='dark'?'light':'dark')}>{theme==='dark'?'☀':'☾'}</button>
        <button className="fd-btn" onClick={() => setModal("history")}>🕘 Lịch sử</button>
        <button className="fd-btn" onClick={() => setModal("schedule")}>⏰ Lịch</button>
        {running ? (
          <button className="fd-stop-btn" onClick={stop}>⏹ Dừng</button>
        ) : (
          <button className="fd-run-btn" onClick={run}>▶ Chạy</button>
        )}
      </header>

      {/* Body */}
      <div className="fd-body">
        {paletteCollapsed ? (
          <button
            className="fd-panel-reopen fd-panel-reopen-left"
            title="Mở bảng node"
            onClick={() => setPaletteCollapsed(false)}
          >⮞</button>
        ) : (
          <>
            <div className="fd-panel-col fd-panel-left" style={{ width: paletteW }}>
              <button
                className="fd-panel-collapse fd-panel-collapse-left"
                title="Thu gọn bảng node"
                onClick={() => setPaletteCollapsed(true)}
              >⮜</button>
              <Palette />
            </div>
            <div className="fd-resizer" onMouseDown={startResize("palette")} title="Kéo để chỉnh rộng" />
          </>
        )}

        <div className={`fd-canvas-wrap${running ? " fd-canvas-running" : ""}`} ref={wrapperRef} onDrop={onDrop} onDragOver={onDragOver} data-vfx-khoi="2">
          <ReactFlow
            nodes={nodesForFlow}
            edges={edgesForFlow}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onNodeDoubleClick={onNodeDoubleClick}
            onEdgeClick={onEdgeClick}
            onEdgeDoubleClick={onEdgeDoubleClick}
            onPaneClick={onPaneClick}
            onInit={(inst) => (rfRef.current = inst)}
            nodeTypes={nodeTypes}
            deleteKeyCode={["Backspace", "Delete"]}
            fitView
            defaultEdgeOptions={{ animated: true, markerEnd: { type: MarkerType.ArrowClosed } }}
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={22} size={1.5} color="#1e293b" />
            <Controls />
            <MiniMap
              nodeColor={(n) => (NODE_DEFS[n.data?.type]?.color) || "#64748b"}
              maskColor="rgba(5,8,15,0.7)"
              style={{ background: "#0d1117" }}
            />
          </ReactFlow>

          {selectedEdgeId && (
            <div className="fd-edge-tools">
              <button className="fd-edge-disconnect" onClick={() => disconnectEdge()}>
                Ngắt kết nối
              </button>
              <span>Double-click đường nối hoặc nhấn Delete</span>
            </div>
          )}

          {nodes.length === 0 && (
            <div className="fd-empty-canvas">
              <div className="fd-empty-art">⬡</div>
              <h3>Bắt đầu xây luồng của bạn</h3>
              <p>Kéo một node từ thanh bên trái thả vào đây.</p>
            </div>
          )}
        </div>

        {inspectorCollapsed ? (
          <button
            className="fd-panel-reopen fd-panel-reopen-right"
            title="Mở bảng cấu hình"
            onClick={() => setInspectorCollapsed(false)}
          >⮜</button>
        ) : (
          <>
            <div className="fd-resizer" onMouseDown={startResize("inspector")} title="Kéo để chỉnh rộng" />
            <div className="fd-panel-col fd-panel-right" style={{ width: inspectorW }}>
              <button
                className="fd-panel-collapse fd-panel-collapse-right"
                title="Thu gọn bảng cấu hình"
                onClick={() => setInspectorCollapsed(true)}
              >⮞</button>
              <Inspector
                workflowActive={savedList.find(w=>w.id===wfId)?.active ?? baseWorkflow.current.active===true}
                node={selectedNode}
                allNodes={nodes}
                edges={edges}
                onSetBranchOrder={setBranchOrder}
                schedules={schedules}
                onOpenSchedules={() => setModal("schedule")}
                onChange={updateNodeData}
                onDelete={deleteNode}
                onClose={() => setSelectedId(null)}
              />
            </div>
          </>
        )}
      </div>

      <LogConsole
        logs={logs}
        onClear={() => setLogs([])}
        open={consoleOpen}
        onToggle={() => setConsoleOpen((o) => !o)}
      />

      {modal === "schedule" && (
        <ScheduleManager
          schedules={schedules}
          onSave={saveSchedule}
          onDelete={deleteSchedule}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "history" && <HistoryModal onClose={() => setModal(null)} />}
      {modal === "workflows" && (
        <WorkflowManager
          currentId={wfId}
          onOpen={loadWorkflow}
          onNew={newWorkflow}
          onChanged={refreshLists}
          onToast={showToast}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "templates" && (
        <TemplatesModal onApply={applyTemplate} onClose={() => setModal(null)} />
      )}
      <InAppToasts toasts={inAppToasts} onDismiss={(id) => setInAppToasts((p) => p.filter((t) => t.id !== id))} />
      {toast && <div className="fd-toast">{toast}</div>}
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <Editor />
    </ReactFlowProvider>
  );
}
