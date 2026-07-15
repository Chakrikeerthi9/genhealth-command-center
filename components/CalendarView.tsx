"use client";

import { useMemo, useState } from "react";
import type { ContentItem } from "@/lib/types";
import { CHANNELS, GRAY, ACCENT } from "@/lib/theme";
import { toISODate } from "@/lib/format";

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface Cell {
  key: string;
  dayNum: number | "";
  inMonth: boolean;
  isToday: boolean;
  items: ContentItem[];
}

export default function CalendarView({
  items,
  onEdit,
}: {
  items: ContentItem[];
  onEdit: (item: ContentItem) => void;
}) {
  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  const byDate = useMemo(() => {
    const map = new Map<string, ContentItem[]>();
    for (const item of items) {
      if (!item.scheduled_date) continue;
      const list = map.get(item.scheduled_date) ?? [];
      list.push(item);
      map.set(item.scheduled_date, list);
    }
    return map;
  }, [items]);

  const cells = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    const todayIso = toISODate(today);
    const result: Cell[] = [];
    for (let i = 0; i < totalCells; i++) {
      const dayNum = i - startOffset + 1;
      const inMonth = dayNum >= 1 && dayNum <= daysInMonth;
      const cellDate = new Date(calYear, calMonth, dayNum);
      const iso = inMonth ? toISODate(cellDate) : "";
      result.push({
        key: `${i}`,
        dayNum: inMonth ? dayNum : "",
        inMonth,
        isToday: inMonth && iso === todayIso,
        items: inMonth ? byDate.get(iso) ?? [] : [],
      });
    }
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calYear, calMonth, byDate]);

  const calendarLabel = new Date(calYear, calMonth, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  function prevMonth() {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  }

  return (
    <div style={{ background: "#fff", border: `1px solid ${GRAY.border}`, borderRadius: 12, padding: 18 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ fontSize: 14, fontWeight: 600 }}>{calendarLabel}</div>
        <div style={{ display: "flex", gap: 6 }}>
          <button
            onClick={prevMonth}
            className="icon-btn"
            style={{
              border: `1px solid ${GRAY.border}`,
              background: "#fff",
              borderRadius: 6,
              width: 28,
              height: 28,
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            ‹
          </button>
          <button
            onClick={nextMonth}
            className="icon-btn"
            style={{
              border: `1px solid ${GRAY.border}`,
              background: "#fff",
              borderRadius: 6,
              width: 28,
              height: 28,
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            ›
          </button>
        </div>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7,1fr)",
          gap: 1,
          background: GRAY.border,
          borderRadius: 8,
          overflow: "hidden",
        }}
      >
        {WEEKDAY_LABELS.map((wd) => (
          <div
            key={wd}
            style={{
              background: GRAY.panel,
              padding: 8,
              fontSize: 11,
              fontWeight: 600,
              color: GRAY.muted,
              textAlign: "center",
            }}
          >
            {wd}
          </div>
        ))}
        {cells.map((day) => (
          <div
            key={day.key}
            style={{
              background: day.inMonth ? "#fff" : GRAY.offMonthBg,
              minHeight: 96,
              padding: 6,
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: !day.inMonth ? GRAY.offMonthNum : day.isToday ? ACCENT : "oklch(40% 0.01 250)",
                fontWeight: 600,
                padding: "2px 4px",
              }}
            >
              {day.dayNum}
            </div>
            {day.items.map((item) => {
              const ch = CHANNELS[item.channel];
              return (
                <div
                  key={item.id}
                  onClick={() => onEdit(item)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    background: ch.bg,
                    borderRadius: 5,
                    padding: "3px 6px",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ width: 5, height: 5, borderRadius: "50%", background: ch.fg, flex: "none" }} />
                  <div
                    style={{
                      fontSize: 10.5,
                      color: "oklch(25% 0.01 250)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {item.title}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
