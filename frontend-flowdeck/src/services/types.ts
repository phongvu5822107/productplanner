import type {Node,Edge} from 'reactflow'
export interface NodeData {type:string;label:string;config:Record<string,unknown>;status?:string;output?:string;
  __scheduleName?:string;__orderIndex?:number;__resourceColor?:string;__resourceKey?:string;
  __actions?:Partial<Record<'run'|'edit'|'duplicate'|'remove',(id:string)=>void>>}
export type FlowNode=Node<NodeData>
export type FlowEdge=Edge<{order?:number}>
export interface Workflow {id?:string;name:string;nodes:FlowNode[];edges:FlowEdge[];active?:boolean;viewport?:{x:number;y:number;zoom:number}}
export interface WorkflowSummary {id:string;name:string;active:boolean;updated_at:string}
export interface LogLine {runId?:string;nodeId?:string;level:'info'|'out'|'err'|'error';message:string;time?:string}
export interface RunSummary {runId:string;workflowId:string;workflowName:string;trigger:string;status:'success'|'error'|'stopped';startedAt:string;finishedAt:string|null;nodeCount?:number}
export interface CronParts {minute:string;hour:string;day:string;month:string;weekday:string}
export interface Schedule extends Record<string,unknown> {id?:string;name:string;enabled:boolean;mode:string;
 preset?:string;interval?:number;time?:string;weekdays?:string[];dayOfMonth?:number;cron?:string;crons?:string[];cronParts?:CronParts;cronDayKind?:string;cronDays?:string[];
 sequenceCadence?:string;sequenceWeekdays?:string[];sequenceEveryDays?:number;sequenceStartDate?:string;sequenceStartTime?:string;sequenceIntervalHours?:number;sequenceEndMode?:string;sequenceCount?:number;sequenceEndTime?:string;
 onceDate?:string;onceTime?:string;firedAt?:string|null;expired?:boolean}
export interface NodeStatus {runId:string;nodeId:string;status:string;output?:string;message?:string}
export interface Notification {title:string;message:string;level?:string}
