"use client";

import { useState } from "react";
import type { Channel, ContentItem, Status } from "@/lib/types";
import { ACCENT, CHANNELS, DANGER, GRAY, pillStyle } from "@/lib/theme";
import { todayISO } from "@/lib/format";

type ScheduleType = "draft" | "now" | "date";

const CHANNEL_ORDER: Channel[] = ["blog", "email", "linkedin"];

export default function ContentModal({
  mode,
  item,
  onClose,
  onSaved,
  onDeleted,
}: {
  mode: "new" | "edit";
  item: ContentItem | null;
  onClose: () => void;
  onSaved: (item: ContentItem) => void;
  onDeleted: (id: string, email: string) => void;
}) {
  const isEditing = mode === "edit" && !!item;

  const [title, setTitle] = useState(item?.title ?? "");
  const [body, setBody] = useState(item?.body ?? "");
  const [channel, setChannel] = useState<Channel>(item?.channel ?? "blog");
  const [scheduleType, setScheduleType] = useState<ScheduleType>(
    item ? (item.status === "draft" ? "draft" : item.status === "published" ? "now" : "date") : "draft"
  );
  const [scheduleDate, setScheduleDate] = useState(item?.scheduled_date ?? todayISO());
  const [email, setEmail] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [topic, setTopic] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generateCount, setGenerateCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const saveDisabled = !title.trim() || !emailValid || saving;
  const deleteDisabled = !emailValid || deleting;

  async function handleGenerate() {
    if (!topic.trim() || generating) return;
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim(), channel, generateCount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setTitle(data.title);
      setBody(data.body);
      setGenerateCount((c) => c + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    if (saveDisabled) return;
    setSaving(true);
    setError(null);
    let status: Status;
    let finalScheduleDate: string | null;
    if (scheduleType === "draft") {
      status = "draft";
      finalScheduleDate = null;
    } else if (scheduleType === "now") {
      status = "published";
      finalScheduleDate = todayISO();
    } else {
      status = "scheduled";
      finalScheduleDate = scheduleDate;
    }

    try {
      const payload = {
        title: title.trim(),
        channel,
        status,
        scheduled_date: finalScheduleDate,
        body,
      };
      const res = isEditing
        ? await fetch(`/api/content/${item!.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...payload, last_edited_by: email.trim() }),
          })
        : await fetch("/api/content", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...payload, created_by: email.trim() }),
          });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      onSaved(data.item);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (deleteDisabled || !item) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/content/${item.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Delete failed");
      onDeleted(item.id, email.trim());
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: GRAY.overlay,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        padding: 24,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: 14,
          width: "100%",
          maxWidth: 560,
          maxHeight: "88vh",
          overflowY: "auto",
          padding: 26,
          boxShadow: `0 20px 60px ${GRAY.shadow}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <div style={{ fontSize: 15, fontWeight: 700 }}>{isEditing ? "Edit content" : "New content"}</div>
          <button
            onClick={onClose}
            className="icon-btn"
            style={{ fontSize: 18, cursor: "pointer", color: GRAY.muted, borderRadius: 6, padding: "2px 6px" }}
          >
            ×
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="AI topic — e.g. reducing documentation time for nurses"
            style={{
              flex: 1,
              boxSizing: "border-box",
              border: `1px solid ${GRAY.border}`,
              borderRadius: 8,
              padding: "8px 10px",
              fontSize: 12.5,
            }}
          />
          <button
            onClick={handleGenerate}
            disabled={!topic.trim() || generating}
            title="Generate with AI"
            className="ai-generate-btn"
            style={{
              cursor: !topic.trim() || generating ? "default" : "pointer",
              color: !topic.trim() || generating ? GRAY.mutedLighter : ACCENT,
              fontSize: 16,
              padding: "7px 10px",
              borderRadius: 6,
              display: "flex",
              alignItems: "center",
              gap: 5,
              flex: "none",
              whiteSpace: "nowrap",
            }}
          >
            <span>✦</span>
            <span style={{ fontSize: 11.5, fontWeight: 600 }}>
              {generating ? "Generating…" : generateCount === 0 ? "Generate" : "Regenerate"}
            </span>
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: GRAY.subtext, display: "block", marginBottom: 5 }}>
              Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Content title"
              style={{
                width: "100%",
                boxSizing: "border-box",
                border: `1px solid ${GRAY.border}`,
                borderRadius: 8,
                padding: "9px 11px",
                fontSize: 13.5,
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: GRAY.subtext, display: "block", marginBottom: 5 }}>
              Content
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write or generate the content body..."
              rows={6}
              style={{
                width: "100%",
                boxSizing: "border-box",
                border: `1px solid ${GRAY.border}`,
                borderRadius: 8,
                padding: "9px 11px",
                fontSize: 13.5,
                resize: "vertical",
                fontFamily: "inherit",
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: GRAY.subtext, display: "block", marginBottom: 6 }}>
              Channel
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              {CHANNEL_ORDER.map((key) => {
                const active = channel === key;
                const c = CHANNELS[key];
                return (
                  <button
                    key={key}
                    onClick={() => setChannel(key)}
                    style={{
                      border: `1px solid ${active ? c.fg : GRAY.border}`,
                      background: active ? c.bg : "#fff",
                      color: active ? c.fg : "oklch(40% 0.01 250)",
                      borderRadius: 7,
                      padding: "7px 14px",
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: GRAY.subtext, display: "block", marginBottom: 6 }}>
              Schedule
            </label>
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              {(
                [
                  { key: "draft", label: "Draft" },
                  { key: "now", label: "Post now" },
                  { key: "date", label: "Specific date" },
                ] as { key: ScheduleType; label: string }[]
              ).map((o) => (
                <button key={o.key} onClick={() => setScheduleType(o.key)} style={pillStyle(scheduleType === o.key)}>
                  {o.label}
                </button>
              ))}
            </div>
            {scheduleType === "date" && (
              <input
                type="date"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                style={{
                  border: `1px solid ${GRAY.border}`,
                  borderRadius: 8,
                  padding: "8px 10px",
                  fontSize: 13,
                }}
              />
            )}
          </div>

          <div
            style={{
              borderTop: `1px solid ${GRAY.border}`,
              paddingTop: 14,
              marginTop: 2,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: GRAY.subtext, display: "block", marginBottom: 5 }}>
                Your email {isEditing ? "(required to save changes or delete)" : "(required to save)"}
              </label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@genhealth.com"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  border: `1px solid ${GRAY.border}`,
                  borderRadius: 8,
                  padding: "9px 11px",
                  fontSize: 13.5,
                }}
              />
            </div>

            {isEditing && deleteConfirm && (
              <div
                style={{
                  background: DANGER.bg,
                  border: `1px solid ${DANGER.border}`,
                  borderRadius: 8,
                  padding: "10px 12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <span style={{ fontSize: 12.5, color: DANGER.text }}>Delete this content permanently?</span>
                <div style={{ display: "flex", gap: 8, flex: "none" }}>
                  <button
                    onClick={() => setDeleteConfirm(false)}
                    style={{ fontSize: 12.5, cursor: "pointer", color: "oklch(40% 0.01 250)" }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmDelete}
                    disabled={deleteDisabled}
                    style={{
                      borderRadius: 6,
                      padding: "6px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: deleteDisabled ? "default" : "pointer",
                      background: deleteDisabled ? DANGER.solidDisabled : DANGER.solid,
                      color: "#fff",
                    }}
                  >
                    {deleting ? "Deleting…" : "Confirm delete"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div style={{ fontSize: 12.5, color: DANGER.text, marginTop: 12 }}>{error}</div>
        )}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 22 }}>
          {isEditing ? (
            <button
              onClick={() => setDeleteConfirm(true)}
              style={{ color: DANGER.action, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
            >
              Delete
            </button>
          ) : (
            <div />
          )}
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={onClose}
              style={{
                border: `1px solid ${GRAY.border}`,
                background: "#fff",
                borderRadius: 8,
                padding: "9px 16px",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saveDisabled}
              style={{
                border: "none",
                borderRadius: 8,
                padding: "9px 18px",
                fontSize: 13,
                fontWeight: 600,
                cursor: saveDisabled ? "default" : "pointer",
                color: "#fff",
                background: saveDisabled ? GRAY.disabled : ACCENT,
              }}
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
