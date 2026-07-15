"use client";

import { useMemo, useRef, useState } from "react";
import type { Channel, ContentItem, Status } from "@/lib/types";
import { GRAY, selectStyle, toggleBtnStyle } from "@/lib/theme";
import { addDaysISO, todayISO } from "@/lib/format";
import BoardView from "./BoardView";
import CalendarView from "./CalendarView";
import ContentModal from "./ContentModal";

type View = "board" | "calendar";
type StatusFilter = "all" | Status;
type ChannelFilter = "all" | Channel;

const STATUS_FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All statuses" },
  { key: "draft", label: "Draft" },
  { key: "scheduled", label: "Scheduled" },
  { key: "published", label: "Published" },
];

const CHANNEL_FILTERS: { key: ChannelFilter; label: string }[] = [
  { key: "all", label: "All channels" },
  { key: "blog", label: "Blog" },
  { key: "email", label: "Email" },
  { key: "linkedin", label: "LinkedIn" },
];

export default function Dashboard({ initialItems }: { initialItems: ContentItem[] }) {
  const [items, setItems] = useState<ContentItem[]>(initialItems);
  const [view, setView] = useState<View>("board");
  const [filterStatus, setFilterStatus] = useState<StatusFilter>("all");
  const [filterChannel, setFilterChannel] = useState<ChannelFilter>("all");
  const [modal, setModal] = useState<{ mode: "new" | "edit"; item: ContentItem | null } | null>(null);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filtered = useMemo(
    () =>
      items.filter(
        (i) => (filterStatus === "all" || i.status === filterStatus) && (filterChannel === "all" || i.channel === filterChannel)
      ),
    [items, filterStatus, filterChannel]
  );

  const metrics = useMemo(() => {
    const today = todayISO();
    const weekEnd = addDaysISO(today, 7);
    const monthPrefix = today.slice(0, 7);
    return {
      totalDrafts: items.filter((i) => i.status === "draft").length,
      scheduledThisWeek: items.filter(
        (i) => i.status === "scheduled" && i.scheduled_date && i.scheduled_date >= today && i.scheduled_date <= weekEnd
      ).length,
      publishedThisMonth: items.filter(
        (i) => i.status === "published" && i.scheduled_date && i.scheduled_date.slice(0, 7) === monthPrefix
      ).length,
      totalActive: items.length,
    };
  }, [items]);

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3000);
  }

  function handleSaved(item: ContentItem) {
    setItems((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      return exists ? prev.map((i) => (i.id === item.id ? item : i)) : [item, ...prev];
    });
  }

  function handleDeleted(id: string, email: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
    showToast(`Deleted by ${email}`);
  }

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: "36px 32px 80px", boxSizing: "border-box" }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 20, marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.01em" }}>Mini Marketing Command Center</div>
          <div style={{ fontSize: 13, color: GRAY.subtext, marginTop: 4 }}>
            GenHealth content pipeline — draft, schedule, and publish across channels.
          </div>
        </div>
        <button
          onClick={() => setModal({ mode: "new", item: null })}
          className="new-content-btn"
          style={{
            flex: "none",
            color: "#fff",
            borderRadius: 8,
            padding: "10px 16px",
            fontSize: 13.5,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          + New content
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { label: "Total drafts", value: metrics.totalDrafts },
          { label: "Scheduled this week", value: metrics.scheduledThisWeek },
          { label: "Published this month", value: metrics.publishedThisMonth },
          { label: "Total active pieces", value: metrics.totalActive },
        ].map((m) => (
          <div key={m.label} style={{ background: "#fff", border: `1px solid ${GRAY.border}`, borderRadius: 10, padding: "16px 18px" }}>
            <div style={{ fontSize: 12, color: GRAY.subtext, marginBottom: 6 }}>{m.label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.01em" }}>{m.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div style={{ position: "relative", display: "inline-flex" }}>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as StatusFilter)}
              style={selectStyle()}
            >
              {STATUS_FILTERS.map((f) => (
                <option key={f.key} value={f.key}>
                  {f.label}
                </option>
              ))}
            </select>
            <span
              style={{
                position: "absolute",
                right: 10,
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: 11,
                color: GRAY.muted,
                pointerEvents: "none",
              }}
            >
              ⌄
            </span>
          </div>
          <div style={{ width: 1, height: 20, background: GRAY.border, margin: "0 2px" }} />
          <div style={{ position: "relative", display: "inline-flex" }}>
            <select
              value={filterChannel}
              onChange={(e) => setFilterChannel(e.target.value as ChannelFilter)}
              style={selectStyle()}
            >
              {CHANNEL_FILTERS.map((f) => (
                <option key={f.key} value={f.key}>
                  {f.label}
                </option>
              ))}
            </select>
            <span
              style={{
                position: "absolute",
                right: 10,
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: 11,
                color: GRAY.muted,
                pointerEvents: "none",
              }}
            >
              ⌄
            </span>
          </div>
        </div>
        <div style={{ display: "flex", background: GRAY.panelAlt, borderRadius: 8, padding: 3, gap: 2, flex: "none" }}>
          <button onClick={() => setView("board")} style={toggleBtnStyle(view === "board")}>
            Board
          </button>
          <button onClick={() => setView("calendar")} style={toggleBtnStyle(view === "calendar")}>
            Calendar
          </button>
        </div>
      </div>

      {view === "board" ? (
        <BoardView items={filtered} onEdit={(item) => setModal({ mode: "edit", item })} />
      ) : (
        <CalendarView items={filtered} onEdit={(item) => setModal({ mode: "edit", item })} />
      )}

      {modal && (
        <ContentModal
          key={modal.item?.id ?? "new"}
          mode={modal.mode}
          item={modal.item}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
          onDeleted={handleDeleted}
        />
      )}

      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            background: "oklch(22% 0.01 250)",
            color: "#fff",
            padding: "11px 16px",
            borderRadius: 8,
            fontSize: 12.5,
            boxShadow: "0 8px 24px oklch(20% 0.01 250 / 0.25)",
            animation: "toastIn 0.2s ease",
            zIndex: 200,
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
