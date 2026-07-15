"use client";

import type { ContentItem, Status } from "@/lib/types";
import { CHANNELS, GRAY, STATUS_LABEL, statusDotColor } from "@/lib/theme";
import { fmtDateLabel } from "@/lib/format";

const COLUMNS: Status[] = ["draft", "scheduled", "published"];

export default function BoardView({
  items,
  onEdit,
}: {
  items: ContentItem[];
  onEdit: (item: ContentItem) => void;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 18, alignItems: "start" }}>
      {COLUMNS.map((status) => {
        const colItems = items.filter((i) => i.status === status);
        return (
          <div key={status} style={{ background: GRAY.panel, borderRadius: 12, padding: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 6px 12px" }}>
              <div
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: statusDotColor(status),
                }}
              />
              <div style={{ fontSize: 13, fontWeight: 600 }}>{STATUS_LABEL[status]}</div>
              <div style={{ fontSize: 12, color: GRAY.mutedLight, marginLeft: 2 }}>{colItems.length}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {colItems.map((item) => {
                const ch = CHANNELS[item.channel];
                return (
                  <div
                    key={item.id}
                    className="board-card"
                    onClick={() => onEdit(item)}
                    style={{
                      background: "#fff",
                      borderRadius: 9,
                      padding: "13px 14px",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 6,
                          background: ch.bg,
                          color: ch.fg,
                          fontSize: 10,
                          fontWeight: 700,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flex: "none",
                        }}
                      >
                        {ch.letter}
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.3, color: GRAY.text }}>
                        {item.title}
                      </div>
                    </div>
                    {item.scheduled_date && (
                      <div style={{ fontSize: 11.5, color: GRAY.muted }}>{fmtDateLabel(item.scheduled_date)}</div>
                    )}
                    {item.last_edited_by && (
                      <div style={{ fontSize: 11, color: GRAY.mutedLight, fontStyle: "italic" }}>
                        edited by {item.last_edited_by}
                      </div>
                    )}
                  </div>
                );
              })}
              {colItems.length === 0 && (
                <div style={{ fontSize: 12, color: GRAY.mutedLighter, padding: "10px 6px" }}>No items</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
