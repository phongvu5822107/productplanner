import type {Schedule,CronParts} from "../services/types";
interface CronField {key:keyof CronParts;label:string;min:number;max:number;hint:string}
import {flow} from "../services/api";
import React, { useEffect, useMemo, useState } from "react";
const uuid = () => crypto.randomUUID();
import {
  WEEKDAYS,
  DAY_KINDS,
  dayKindToCron,
  inferDayKind,
  presetDays,
  describeDays,
  sequenceDayKind,
  toggleDay,
} from "../lib/weekdayFilter";

const PRESETS = [
  { id: "minutely", label: "Mỗi phút", draft: { mode: "interval-minutes", interval: 1 } },
  { id: "every-5-minutes", label: "Mỗi 5 phút", draft: { mode: "interval-minutes", interval: 5 } },
  { id: "hourly", label: "Mỗi giờ", draft: { mode: "interval-hours", interval: 1 } },
  { id: "daily-0800", label: "Hằng ngày lúc 08:00", draft: { mode: "daily", time: "08:00" } },
  { id: "daily-1800", label: "Hằng ngày lúc 18:00", draft: { mode: "daily", time: "18:00" } },
  { id: "monday-0900", label: "Thứ 2 hàng tuần lúc 09:00", draft: { mode: "weekly", weekdays: ["1"], time: "09:00" } },
];

// Trường "Thứ" không nằm trong lưới: lấy từ bộ chọn ngày (cronDayKind + cronDays).
const CRON_FIELDS: CronField[] = [
  { key: "minute", label: "Phút", min: 0, max: 59, hint: "0-59 hoặc *" },
  { key: "hour", label: "Giờ", min: 0, max: 23, hint: "0-23 hoặc *" },
  { key: "day", label: "Ngày", min: 1, max: 31, hint: "1-31 hoặc *" },
  { key: "month", label: "Tháng", min: 1, max: 12, hint: "1-12 hoặc *" },
];

const DEFAULT_DRAFT = {
  id: "",
  name: "",
  enabled: true,
  preset: "daily-0800",
  mode: "daily",
  interval: 5,
  time: "08:00",
  weekdays: ["1"],
  dayOfMonth: 1,
  cron: "0 8 * * *",
  cronParts: { minute: "0", hour: "8", day: "*", month: "*", weekday: "*" },
  cronDayKind: "all",
  cronDays: [] as string[],
  sequenceCadence: "daily",
  sequenceWeekdays: [] as string[],
  sequenceEveryDays: 1,
  sequenceStartDate: localToday(),
  sequenceStartTime: "08:00",
  sequenceIntervalHours: 2,
  sequenceEndMode: "count",
  sequenceCount: 5,
  sequenceEndTime: "16:00",
  onceDate: localToday(),
  onceTime: "08:00",
};

export default function ScheduleManager({ schedules, onSave, onDelete, onClose }: {schedules:Schedule[];onSave:(s:Schedule)=>void|Promise<void>;onDelete:(id:string)=>void|Promise<void>;onClose:()=>void}) {
  const [draft, setDraft] = useState(blank());
  const [autoStart, setAutoStart] = useState(false);
  const [autoStartSaving, setAutoStartSaving] = useState(false);

  useEffect(() => {
    flow.getAutoStart().then(setAutoStart).catch(() => {});
  }, []);

  const crons = useMemo(() => buildCrons(draft), [draft]);
  const cron = crons[0] || "";
  const preview = useMemo(() => describeSchedule(draft), [draft]);
  const cronLooksValid = isCronValid(draft);
  const missingDays = daysMissing(draft);
  // Lịch "một lần" ở mốc quá khứ: back-end sẽ đánh dấu hết hạn ngay khi lưu,
  // nên chặn tại form cho người dùng biết lý do.
  const oncePast = draft.mode === "once" && cronLooksValid && isOncePast(draft);
  const canSubmit = cronLooksValid && !oncePast;

  const toggleAutoStart = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.checked;
    setAutoStart(next);
    setAutoStartSaving(true);
    try {
      const applied = await flow.setAutoStart(next);
      setAutoStart(!!applied);
    } catch {
      setAutoStart(!next);
    } finally {
      setAutoStartSaving(false);
    }
  };

  const applyPreset = (presetId: string) => {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setDraft((d) => ({
      ...d,
      preset: presetId,
      ...preset.draft,
    }));
  };

  const setMode = (mode: string) => {
    setDraft((d) => ({
      ...d,
      preset: "custom",
      mode,
      interval: d.interval || 5,
      time: d.time || "08:00",
      weekdays: d.weekdays?.length ? d.weekdays : ["1"],
      dayOfMonth: d.dayOfMonth || 1,
      cronParts: d.cronParts || parseCronParts(d.cron),
      sequenceCadence: d.sequenceCadence || "daily",
      sequenceEveryDays: d.sequenceEveryDays || 1,
      sequenceStartDate: d.sequenceStartDate || localToday(),
      sequenceStartTime: d.sequenceStartTime || "08:00",
      sequenceIntervalHours: d.sequenceIntervalHours || 2,
      sequenceEndMode: d.sequenceEndMode || "count",
      sequenceCount: d.sequenceCount || 5,
      sequenceEndTime: d.sequenceEndTime || "16:00",
      onceDate: d.onceDate || localToday(),
      onceTime: d.onceTime || "08:00",
    }));
  };

  const setCronPart = (key: keyof CronParts, value: string) => {
    setDraft((d) => ({
      ...d,
      preset: "custom",
      mode: "cron",
      cronParts: { ...(d.cronParts || parseCronParts(d.cron)), [key]: value },
    }));
  };

  const toggleWeekday = (value: string) => {
    setDraft((d) => ({ ...d, preset: "custom", weekdays: toggleDay(d.weekdays, value) }));
  };

  // Chuyển sang "Chọn ngày" khi chưa tick ngày nào: điền sẵn theo lựa chọn trước đó.
  const setCronDayKind = (kind: string) => {
    setDraft((d) => ({
      ...d,
      preset: "custom",
      cronDayKind: kind,
      cronDays: kind === "custom" && !d.cronDays?.length ? presetDays(d.cronDayKind) : d.cronDays,
    }));
  };

  const toggleCronDay = (value: string) => {
    setDraft((d) => ({ ...d, preset: "custom", cronDays: toggleDay(d.cronDays, value) }));
  };

  const setSequenceCadence = (cadence: string) => {
    setDraft((d) => ({
      ...d,
      preset: "custom",
      sequenceCadence: cadence,
      sequenceWeekdays:
        cadence === "custom-days" && !d.sequenceWeekdays?.length
          ? presetDays(sequenceDayKind(d.sequenceCadence))
          : d.sequenceWeekdays,
    }));
  };

  const toggleSequenceDay = (value: string) => {
    setDraft((d) => ({ ...d, preset: "custom", sequenceWeekdays: toggleDay(d.sequenceWeekdays, value) }));
  };

  const edit = (schedule: Schedule) => {
    setDraft({
      ...DEFAULT_DRAFT,
      ...schedule,
      id: schedule.id || "",
      preset: schedule.preset || "custom",
      mode: schedule.mode || inferMode(schedule),
      interval: Number(schedule.interval || DEFAULT_DRAFT.interval),
      time: schedule.time || DEFAULT_DRAFT.time,
      weekdays: Array.isArray(schedule.weekdays) && schedule.weekdays.length ? schedule.weekdays.map(String) : DEFAULT_DRAFT.weekdays,
      dayOfMonth: Number(schedule.dayOfMonth || DEFAULT_DRAFT.dayOfMonth),
      cron: schedule.cron || DEFAULT_DRAFT.cron,
      crons: Array.isArray(schedule.crons) ? schedule.crons : undefined,
      cronParts: schedule.cronParts || parseCronParts(schedule.cron || DEFAULT_DRAFT.cron),
      cronDayKind: cronDaySelection(schedule).kind,
      cronDays: cronDaySelection(schedule).days.map(String),
      sequenceCadence: schedule.sequenceCadence || DEFAULT_DRAFT.sequenceCadence,
      sequenceWeekdays: Array.isArray(schedule.sequenceWeekdays) ? schedule.sequenceWeekdays.map(String) : [],
      sequenceEveryDays: Number(schedule.sequenceEveryDays || DEFAULT_DRAFT.sequenceEveryDays),
      sequenceStartDate: schedule.sequenceStartDate || DEFAULT_DRAFT.sequenceStartDate,
      sequenceStartTime: schedule.sequenceStartTime || DEFAULT_DRAFT.sequenceStartTime,
      sequenceIntervalHours: Number(schedule.sequenceIntervalHours || DEFAULT_DRAFT.sequenceIntervalHours),
      sequenceEndMode: schedule.sequenceEndMode || DEFAULT_DRAFT.sequenceEndMode,
      sequenceCount: Number(schedule.sequenceCount || DEFAULT_DRAFT.sequenceCount),
      sequenceEndTime: schedule.sequenceEndTime || DEFAULT_DRAFT.sequenceEndTime,
      onceDate: schedule.onceDate || DEFAULT_DRAFT.onceDate,
      onceTime: schedule.onceTime || DEFAULT_DRAFT.onceTime,
    });
  };

  // Lịch "một lần" đã chạy/hết hạn: bật lại (enabled=true) là vô nghĩa vì
  // registerOnce thấy mốc quá khứ sẽ đánh dấu hết hạn ngay. Nên mở form sửa
  // kèm mốc mới mặc định (5 phút tới) để chỉ cần bấm Lưu là chạy lại được.
  const rearm = (schedule: Schedule) => {
    const soon = inMinutes(5);
    edit({ ...schedule, onceDate: soon.date, onceTime: soon.time, enabled: true });
  };

  const submit = async () => {
    if (!draft.name.trim()) return;
    if (!canSubmit) return;
    const normalized: Schedule = {
      ...draft,
      id: draft.id || `sched-${uuid()}`,
      name: draft.name.trim(),
      cron,
      crons,
      enabled: draft.enabled !== false,
    };
    // Lưu lịch "một lần" từ form = tái vũ trang: bỏ cờ đã-chạy/hết-hạn cũ.
    if (normalized.mode === "once") { normalized.firedAt = null; normalized.expired = false; }
    await onSave(normalized);
    setDraft(blank());
  };

  const reset = () => setDraft(blank());

  return (
    <div className="fd-modal-backdrop" onClick={onClose}>
      <div className="fd-modal fd-modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="fd-modal-head">
          <h2>⏰ Quản lý lịch</h2>
          <button className="fd-iconbtn" onClick={onClose}>✕</button>
        </div>

        <div className="fd-modal-body fd-sched-body">
          <div className="fd-sched-form">
            <h3>{draft.id ? "Sửa lịch" : "Tạo lịch mới"}</h3>

            <label className="fd-field">
              <span className="fd-field-label">Tên lịch</span>
              <input
                className="fd-input"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="vd: Mỗi sáng 8h"
              />
            </label>

            <label className="fd-field">
              <span className="fd-field-label">Mẫu thời gian</span>
              <select
                className="fd-input"
                value={draft.preset || "custom"}
                onChange={(e) => {
                  if (e.target.value === "custom") setDraft({ ...draft, preset: "custom" });
                  else applyPreset(e.target.value);
                }}
              >
                {PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
                <option value="custom">Tự tùy chỉnh</option>
              </select>
            </label>

            <div className="fd-sched-custom">
              <label className="fd-field">
                <span className="fd-field-label">Kiểu lặp</span>
                <select className="fd-input" value={draft.mode} onChange={(e) => setMode(e.target.value)}>
                  <option value="interval-minutes">Mỗi X phút</option>
                  <option value="interval-hours">Mỗi X giờ</option>
                  <option value="daily">Hằng ngày</option>
                  <option value="weekly">Hằng tuần</option>
                  <option value="monthly">Hằng tháng</option>
                  <option value="once">Một lần (ngày + giờ)</option>
                  <option value="sequence">Chuỗi lặp</option>
                  <option value="cron">Tùy chỉnh thời gian</option>
                </select>
              </label>

              {(draft.mode === "interval-minutes" || draft.mode === "interval-hours") && (
                <label className="fd-field">
                  <span className="fd-field-label">Khoảng lặp</span>
                  <input
                    className="fd-input"
                    type="number"
                    min="1"
                    max={draft.mode === "interval-minutes" ? 59 : 23}
                    value={draft.interval}
                    onChange={(e) => setDraft({ ...draft, preset: "custom", interval: Number(e.target.value) })}
                  />
                </label>
              )}

              {["daily", "weekly", "monthly"].includes(draft.mode) && (
                <label className="fd-field">
                  <span className="fd-field-label">Giờ chạy</span>
                  <input
                    className="fd-input"
                    type="time"
                    value={draft.time}
                    onChange={(e) => setDraft({ ...draft, preset: "custom", time: e.target.value })}
                  />
                </label>
              )}

              {draft.mode === "weekly" && (
                <div className="fd-field">
                  <span className="fd-field-label">Ngày trong tuần</span>
                  <WeekdayChips selected={draft.weekdays} onToggle={toggleWeekday} />
                </div>
              )}

              {draft.mode === "monthly" && (
                <label className="fd-field">
                  <span className="fd-field-label">Ngày trong tháng</span>
                  <input
                    className="fd-input"
                    type="number"
                    min="1"
                    max="31"
                    value={draft.dayOfMonth}
                    onChange={(e) => setDraft({ ...draft, preset: "custom", dayOfMonth: Number(e.target.value) })}
                  />
                </label>
              )}

              {draft.mode === "cron" && (
                <div className="fd-field">
                  <span className="fd-field-label">Tùy chỉnh thời gian</span>
                  <div className="fd-cron-grid">
                    {CRON_FIELDS.map((field) => (
                      <CronWheelField
                        key={field.key}
                        field={field}
                        value={(draft.cronParts || parseCronParts(draft.cron))[field.key]}
                        onChange={(value) => setCronPart(field.key, value)}
                      />
                    ))}
                  </div>
                  <label className="fd-field fd-cron-days">
                    <span className="fd-field-label">Ngày trong tuần</span>
                    <select className="fd-input" value={draft.cronDayKind} onChange={(e) => setCronDayKind(e.target.value)}>
                      {DAY_KINDS.map((k) => (
                        <option key={k.id} value={k.id}>{k.label}</option>
                      ))}
                    </select>
                  </label>
                  {draft.cronDayKind === "custom" && (
                    <WeekdayChips selected={draft.cronDays} onToggle={toggleCronDay} />
                  )}
                  <p className="fd-sched-combo">
                    {describeCronParts(draft.cronParts || parseCronParts(draft.cron), cronDaySelection(draft))}
                  </p>
                </div>
              )}

              {draft.mode === "sequence" && (
                <div className="fd-sequence-box">
                  <label className="fd-field">
                    <span className="fd-field-label">Lặp theo</span>
                    <select
                      className="fd-input"
                      value={draft.sequenceCadence}
                      onChange={(e) => setSequenceCadence(e.target.value)}
                    >
                      <option value="daily">Hằng ngày</option>
                      <option value="weekdays">Ngày thường (T2–T6)</option>
                      <option value="weekend">Cuối tuần (T7, CN)</option>
                      <option value="custom-days">Chọn ngày trong tuần</option>
                      <option value="every-days">Mỗi X ngày</option>
                    </select>
                  </label>

                  {draft.sequenceCadence === "custom-days" && (
                    <WeekdayChips selected={draft.sequenceWeekdays} onToggle={toggleSequenceDay} />
                  )}

                  {draft.sequenceCadence === "every-days" && (
                    <div className="fd-row2">
                      <label className="fd-field">
                        <span className="fd-field-label">Số ngày</span>
                        <input
                          className="fd-input"
                          type="number"
                          min="1"
                          max="365"
                          value={draft.sequenceEveryDays}
                          onChange={(e) => setDraft({ ...draft, preset: "custom", sequenceEveryDays: Number(e.target.value) })}
                        />
                      </label>
                      <label className="fd-field">
                        <span className="fd-field-label">Ngày mốc</span>
                        <input
                          className="fd-input"
                          type="date"
                          value={draft.sequenceStartDate}
                          onChange={(e) => setDraft({ ...draft, preset: "custom", sequenceStartDate: e.target.value })}
                        />
                      </label>
                    </div>
                  )}

                  <div className="fd-row2">
                    <label className="fd-field">
                      <span className="fd-field-label">Bắt đầu lúc</span>
                      <input
                        className="fd-input"
                        type="time"
                        value={draft.sequenceStartTime}
                        onChange={(e) => setDraft({ ...draft, preset: "custom", sequenceStartTime: e.target.value })}
                      />
                    </label>
                    <label className="fd-field">
                      <span className="fd-field-label">Lặp mỗi (giờ)</span>
                      <input
                        className="fd-input"
                        type="number"
                        min="1"
                        max="23"
                        value={draft.sequenceIntervalHours}
                        onChange={(e) => setDraft({ ...draft, preset: "custom", sequenceIntervalHours: Number(e.target.value) })}
                      />
                    </label>
                  </div>

                  <label className="fd-field">
                    <span className="fd-field-label">Kết thúc bằng</span>
                    <select
                      className="fd-input"
                      value={draft.sequenceEndMode}
                      onChange={(e) => setDraft({ ...draft, preset: "custom", sequenceEndMode: e.target.value })}
                    >
                      <option value="count">Số lần lặp</option>
                      <option value="until">Giờ kết thúc</option>
                    </select>
                  </label>

                  {draft.sequenceEndMode === "count" ? (
                    <label className="fd-field">
                      <span className="fd-field-label">Số lần</span>
                      <input
                        className="fd-input"
                        type="number"
                        min="1"
                        max="24"
                        value={draft.sequenceCount}
                        onChange={(e) => setDraft({ ...draft, preset: "custom", sequenceCount: Number(e.target.value) })}
                      />
                    </label>
                  ) : (
                    <label className="fd-field">
                      <span className="fd-field-label">Kết thúc lúc</span>
                      <input
                        className="fd-input"
                        type="time"
                        value={draft.sequenceEndTime}
                        onChange={(e) => setDraft({ ...draft, preset: "custom", sequenceEndTime: e.target.value })}
                      />
                    </label>
                  )}

                  <p className="fd-sched-combo">{describeSequence(draft)}</p>
                </div>
              )}

              {draft.mode === "once" && (
                <div className="fd-row2">
                  <label className="fd-field">
                    <span className="fd-field-label">Ngày chạy</span>
                    <input
                      className="fd-input"
                      type="date"
                      value={draft.onceDate}
                      onChange={(e) => setDraft({ ...draft, preset: "custom", onceDate: e.target.value })}
                    />
                  </label>
                  <label className="fd-field">
                    <span className="fd-field-label">Giờ chạy</span>
                    <input
                      className="fd-input"
                      type="time"
                      value={draft.onceTime}
                      onChange={(e) => setDraft({ ...draft, preset: "custom", onceTime: e.target.value })}
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="fd-sched-preview">
              <span>{preview}</span>
            </div>
            {!cronLooksValid && draft.mode === "once" && (
              <p className="fd-warn">Lịch một lần cần cả ngày và giờ hợp lệ.</p>
            )}
            {missingDays && <p className="fd-warn">Chọn ít nhất 1 ngày trong tuần.</p>}
            {!cronLooksValid && !missingDays && draft.mode !== "once" && (
              <p className="fd-warn">Tùy chỉnh thời gian chỉ nhận số trong khoảng hợp lệ hoặc dấu *.</p>
            )}
            {oncePast && (
              <p className="fd-warn">
                Mốc này đã trôi qua — FlowDeck không chạy bù. Hãy chọn ngày/giờ trong tương lai.
              </p>
            )}

            <div className="fd-sched-form-actions">
              <button className="fd-primary-btn" onClick={submit} disabled={!canSubmit}>
                {draft.id ? "💾 Lưu thay đổi" : "+ Thêm lịch"}
              </button>
              {draft.id && <button className="fd-btn" onClick={reset}>Hủy sửa</button>}
            </div>
          </div>

          <div className="fd-sched-list">
            <h3>Lịch đã lưu ({schedules.length})</h3>
            {schedules.length === 0 && <p className="fd-muted">Chưa có lịch nào. Tạo lịch ở bên trái, sau đó chọn lịch trong node Lịch.</p>}
            {schedules.map((s) => (
              <div key={s.id} className="fd-sched-card">
                <div className="fd-sched-info">
                  <div className="fd-sched-name">
                    <span className={`fd-sched-led ${s.enabled ? "on" : "off"}`} />
                    {s.name || "(không tên)"}
                    {s.mode === "once" && s.firedAt && <span className="fd-sched-badge">Đã chạy</span>}
                    {s.mode === "once" && s.expired && <span className="fd-sched-badge fd-sched-badge-expired">Hết hạn</span>}
                  </div>
                  <div className="fd-sched-meta">
                    {describeSchedule(s)}
                  </div>
                </div>
                <div className="fd-sched-controls">
                  <button className="fd-mini-btn" onClick={() => edit(s)}>Sửa</button>
                  {s.mode === "once" && (s.firedAt || s.expired) ? (
                    <button className="fd-mini-btn" title="Đặt mốc mới để chạy lại" onClick={() => rearm(s)}>
                      Đặt lại
                    </button>
                  ) : (
                    <button className="fd-mini-btn" onClick={() => onSave({ ...s, enabled: !s.enabled })}>
                      {s.enabled ? "Tắt" : "Bật"}
                    </button>
                  )}
                  <button className="fd-mini-btn fd-mini-danger" onClick={() => s.id && onDelete(s.id)}>
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="fd-sched-footer">
          <label className="fd-autostart">
            <input type="checkbox" checked={autoStart} disabled={autoStartSaving} onChange={toggleAutoStart} />
            <span>
              <strong>Tự khởi động cùng Windows</strong>
              <small>App sẽ tự chạy ẩn xuống khay khi bạn đăng nhập máy.</small>
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}

function blank(): typeof DEFAULT_DRAFT & {crons?:string[]} {
  return { ...DEFAULT_DRAFT, id: "", name: "" };
}

function WeekdayChips({ selected, onToggle }: {selected?:string[];onToggle:(v:string)=>void}) {
  return (
    <div className="fd-weekday-row">
      {WEEKDAYS.map((d) => (
        <button
          key={d.value}
          type="button"
          className={`fd-chip ${selected?.includes(d.value) ? "active" : ""}`}
          onClick={() => onToggle(d.value)}
        >
          {d.label}
        </button>
      ))}
    </div>
  );
}

// Lịch tạo trước khi có bộ chọn ngày chưa có cronDayKind -> suy từ trường "Thứ" cũ.
function cronDaySelection(schedule: Schedule) {
  if (schedule.cronDayKind) return { kind: schedule.cronDayKind, days: schedule.cronDays || [] };
  return inferDayKind((schedule.cronParts || parseCronParts(schedule.cron)).weekday);
}

// "Chọn ngày" nhưng chưa tick ngày nào (Tùy chỉnh thời gian hoặc Chuỗi lặp).
function daysMissing(schedule: Schedule) {
  if (schedule.mode === "cron") {
    const { kind, days } = cronDaySelection(schedule);
    return dayKindToCron(kind, days) === "";
  }
  if (schedule.mode === "sequence") {
    return dayKindToCron(sequenceDayKind(schedule.sequenceCadence), schedule.sequenceWeekdays) === "";
  }
  return false;
}

function CronWheelField({ field, value, onChange }: {field:CronField;value?:string;onChange:(v:string)=>void}) {
  const text = value ?? "*";

  const commit = (next: string) => {
    if (next === "" || next === "*") {
      onChange(next);
      return;
    }
    if (!/^\d+$/.test(next)) return;
    onChange(String(clamp(Number(next), field.min, field.max)));
  };

  const onWheel = (e: React.WheelEvent<HTMLInputElement>) => {
    e.preventDefault();
    const current = /^\d+$/.test(text) ? Number(text) : field.min;
    const delta = e.deltaY < 0 ? 1 : -1;
    onChange(String(clamp(current + delta, field.min, field.max)));
  };

  const onBlur = () => {
    if (text === "") onChange("*");
  };

  return (
    <label className="fd-cron-part">
      <span>{field.label}</span>
      <input
        className="fd-input"
        value={text}
        inputMode="numeric"
        title={field.hint}
        onWheel={onWheel}
        onBlur={onBlur}
        onChange={(e) => commit(e.target.value.trim())}
      />
    </label>
  );
}

function parseOnceParts(s: Schedule) {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s.onceDate || ""));
  const t = /^(\d{1,2}):(\d{2})$/.exec(String(s.onceTime || ""));
  if (!d || !t) return null;
  return { year: Number(d[1]), month: Number(d[2]), day: Number(d[3]), hour: Number(t[1]), minute: Number(t[2]) };
}

// Mốc "một lần" đã trôi qua chưa? Dùng CÙNG ngưỡng 60s với registerOnce trong
// electron/main.cjs (phút hiện tại vẫn coi là "đến giờ") để UI và back-end
// không kết luận khác nhau.
function isOncePast(s: Schedule) {
  const t = parseOnceParts(s);
  if (!t) return false;
  const target = new Date(t.year, t.month - 1, t.day, t.hour, t.minute, 0, 0);
  return target.getTime() + 60000 <= Date.now();
}

export function buildCrons(schedule: Schedule) {
  if (schedule.mode === "sequence") return sequenceCrons(schedule);
  if (schedule.mode === "once") {
    const t = parseOnceParts(schedule);
    return t ? [`${t.minute} ${t.hour} ${t.day} ${t.month} *`] : [];
  }

  const [hourRaw, minuteRaw] = String(schedule.time || "08:00").split(":");
  const hour = clamp(Number(hourRaw), 0, 23);
  const minute = clamp(Number(minuteRaw), 0, 59);
  const interval = Math.max(1, Number(schedule.interval || 1));

  switch (schedule.mode) {
    case "interval-minutes":
      return [interval <= 1 ? "* * * * *" : `*/${Math.min(interval, 59)} * * * *`];
    case "interval-hours":
      return [interval <= 1 ? `0 * * * *` : `0 */${Math.min(interval, 23)} * * *`];
    case "weekly": {
      const days = Array.isArray(schedule.weekdays) && schedule.weekdays.length ? schedule.weekdays.join(",") : "1";
      return [`${minute} ${hour} * * ${days}`];
    }
    case "monthly":
      return [`${minute} ${hour} ${clamp(Number(schedule.dayOfMonth || 1), 1, 31)} * *`];
    case "cron": {
      const { kind, days } = cronDaySelection(schedule);
      return [cronFromParts(schedule.cronParts || parseCronParts(schedule.cron), dayKindToCron(kind, days))];
    }
    case "daily":
    default:
      return [`${minute} ${hour} * * *`];
  }
}

function describeSchedule(schedule: Schedule) {
  if (!schedule.mode && schedule.cron) return `Tùy chỉnh thời gian: ${schedule.cron}`;
  if (schedule.mode === "once") {
    const t = parseOnceParts(schedule);
    return t
      ? `Chạy một lần lúc ${pad2(t.hour)}:${pad2(t.minute)} ngày ${pad2(t.day)}/${pad2(t.month)}/${t.year}`
      : "Chưa đặt ngày/giờ";
  }
  if (schedule.mode === "sequence") return describeSequence(schedule);
  const time = schedule.time || "08:00";
  const interval = Number(schedule.interval || 1);
  switch (schedule.mode) {
    case "interval-minutes":
      return interval <= 1 ? "Chạy mỗi phút" : `Chạy mỗi ${interval} phút`;
    case "interval-hours":
      return interval <= 1 ? "Chạy mỗi giờ" : `Chạy mỗi ${interval} giờ`;
    case "weekly": {
      const days = (schedule.weekdays || ["1"])
        .map((v) => WEEKDAYS.find((d) => d.value === String(v))?.label)
        .filter(Boolean)
        .join(", ");
      return `Chạy ${days || "T2"} lúc ${time}`;
    }
    case "monthly":
      return `Chạy ngày ${schedule.dayOfMonth || 1} hằng tháng lúc ${time}`;
    case "cron":
      return describeCronParts(schedule.cronParts || parseCronParts(schedule.cron), cronDaySelection(schedule));
    case "daily":
    default:
      return `Chạy hằng ngày lúc ${time}`;
  }
}

function inferMode(schedule: Schedule) {
  if (schedule.mode) return schedule.mode;
  return "cron";
}

function parseCronParts(cron?: string) {
  const [minute = "0", hour = "8", day = "*", month = "*", weekday = "*"] = String(cron || DEFAULT_DRAFT.cron).trim().split(/\s+/);
  return { minute, hour, day, month, weekday };
}

function cronFromParts(parts = DEFAULT_DRAFT.cronParts, weekdayExpr = "*") {
  return [...CRON_FIELDS.map((field) => normalizeCronPart(parts[field.key], field)), weekdayExpr].join(" ");
}

function normalizeCronPart(value: unknown, field: CronField) {
  const text = String(value ?? "*").trim();
  if (text === "" || text === "*") return "*";
  if (!/^\d+$/.test(text)) return "*";
  return String(clamp(Number(text), field.min, field.max));
}

function isCronValid(schedule: Schedule) {
  if (schedule.mode === "once") return !!parseOnceParts(schedule);
  if (schedule.mode === "sequence") {
    if (daysMissing(schedule)) return false;
    return sequenceTimes(schedule).length > 0 && buildCrons(schedule).every((c) => c.trim().split(/\s+/).length === 5);
  }
  if (schedule.mode !== "cron") return buildCrons(schedule).every((c) => c.trim().split(/\s+/).length === 5);
  if (daysMissing(schedule)) return false;
  const parts = schedule.cronParts || parseCronParts(schedule.cron);
  return CRON_FIELDS.every((field) => {
    const value = String(parts[field.key] ?? "*").trim();
    if (value === "*") return true;
    if (!/^\d+$/.test(value)) return false;
    const n = Number(value);
    return n >= field.min && n <= field.max;
  });
}

function describeCronParts(parts: CronParts = DEFAULT_DRAFT.cronParts, { kind = "all", days = [] }: {kind?:string;days?:string[]} = {}) {
  const p: Partial<CronParts> = {};
  for (const field of CRON_FIELDS) p[field.key] = normalizeCronPart(parts[field.key], field);

  const minute = p.minute;
  const hour = p.hour;
  const day = p.day;
  const month = p.month;
  const time = hour !== "*" && minute !== "*" ? `${pad2(hour)}:${pad2(minute)}` : null;
  const daysText = describeDays(kind, days);
  const daysSuffix = kind === "all" ? "" : `, ${daysText}`;

  if (time && day === "*" && month === "*") return `Chạy ${daysText} lúc ${time}`;
  if (time && day !== "*" && month === "*" && kind === "all") return `Chạy ngày ${day} hằng tháng lúc ${time}`;
  if (minute === "*" && hour !== "*" && day === "*" && month === "*") return `Chạy mỗi phút trong giờ ${pad2(hour)}:00-${pad2(hour)}:59${daysSuffix}`;
  if (minute !== "*" && hour === "*" && day === "*" && month === "*") return `Chạy mỗi giờ ở phút ${pad2(minute)}${daysSuffix}`;

  return `Chạy khi phút ${minute}, giờ ${hour}, ngày ${day}, tháng ${month}${daysSuffix}`;
}

function sequenceTimes(schedule: Schedule) {
  const start = timeToMinutes(schedule.sequenceStartTime || "08:00");
  const step = Math.max(1, Math.min(23, Number(schedule.sequenceIntervalHours || 1))) * 60;
  if (schedule.sequenceEndMode === "until") {
    const end = timeToMinutes(schedule.sequenceEndTime || "18:00");
    if (end < start) return [];
    const out = [];
    for (let t = start; t <= end && out.length < 24; t += step) out.push(minutesToTime(t));
    return out;
  }
  const count = Math.max(1, Math.min(24, Number(schedule.sequenceCount || 1)));
  const out = [];
  for (let i = 0; i < count; i++) {
    const t = start + i * step;
    if (t >= 24 * 60) break;
    out.push(minutesToTime(t));
  }
  return out;
}

function sequenceCrons(schedule: Schedule) {
  const weekday = dayKindToCron(sequenceDayKind(schedule.sequenceCadence), schedule.sequenceWeekdays);
  return sequenceTimes(schedule).map((time) => {
    const [hour, minute] = time.split(":").map(Number);
    return `${minute} ${hour} * * ${weekday}`;
  });
}

function describeSequence(schedule: Schedule) {
  const times = sequenceTimes(schedule);
  if (!times.length) return "Giờ kết thúc phải sau giờ bắt đầu trong cùng một ngày.";
  const cadence =
    schedule.sequenceCadence === "every-days"
      ? `mỗi ${Math.max(1, Number(schedule.sequenceEveryDays || 1))} ngày, tính từ ${formatDate(schedule.sequenceStartDate || localToday())}`
      : describeDays(sequenceDayKind(schedule.sequenceCadence), schedule.sequenceWeekdays);
  return `Chạy ${times.join(", ")} ${cadence}`;
}

function timeToMinutes(value: string) {
  const [h, m] = String(value || "00:00").split(":").map(Number);
  return clamp(h, 0, 23) * 60 + clamp(m, 0, 59);
}

function minutesToTime(value: number) {
  const minutes = Math.max(0, value);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

// Mốc local cách hiện tại N phút -> { date: "YYYY-MM-DD", time: "HH:MM" }.
function inMinutes(n: number) {
  const d = new Date(Date.now() + n * 60000);
  return {
    date: `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`,
    time: `${pad2(d.getHours())}:${pad2(d.getMinutes())}`,
  };
}

function localToday() {
  const d = new Date();
  const y = d.getFullYear();
  const m = pad2(d.getMonth() + 1);
  const day = pad2(d.getDate());
  return `${y}-${m}-${day}`;
}

function formatDate(value: string) {
  const [y, m, d] = String(value || "").split("-");
  return y && m && d ? `${d}/${m}/${y}` : value;
}

function pad2(value: unknown) {
  return String(value).padStart(2, "0");
}

function clamp(value: number|undefined, min: number, max: number) {
  if (value === undefined || !Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}
