import type { CSSProperties } from "react";
import type { Channel, Status } from "./types";

export const ACCENT = "oklch(52% 0.11 150)";
export const ACCENT_HOVER = "oklch(46% 0.11 150)";
export const ACCENT_SOFT = "oklch(94% 0.04 150)";

export const GRAY = {
  bg: "oklch(98% 0.003 250)",
  text: "oklch(22% 0.01 250)",
  subtext: "oklch(48% 0.01 250)",
  border: "oklch(90% 0.006 250)",
  borderHover: "oklch(78% 0.01 250)",
  panel: "oklch(96% 0.003 250)",
  panelAlt: "oklch(94% 0.004 250)",
  muted: "oklch(50% 0.01 250)",
  mutedLight: "oklch(55% 0.01 250)",
  mutedLighter: "oklch(60% 0.01 250)",
  overlay: "oklch(20% 0.01 250 / 0.4)",
  shadow: "oklch(20% 0.01 250 / 0.18)",
  offMonthBg: "oklch(97% 0.002 250)",
  offMonthNum: "oklch(80% 0.005 250)",
  disabled: "oklch(80% 0.01 250)",
  scheduledDot: "oklch(58% 0.1 260)",
};

export const DANGER = {
  bg: "oklch(96% 0.03 30)",
  border: "oklch(85% 0.05 30)",
  text: "oklch(35% 0.05 30)",
  action: "oklch(48% 0.12 30)",
  solid: "oklch(50% 0.15 30)",
  solidDisabled: "oklch(85% 0.01 30)",
};

export const CHANNELS: Record<
  Channel,
  { label: string; letter: string; fg: string; bg: string }
> = {
  blog: { label: "Blog", letter: "B", fg: "oklch(48% 0.1 260)", bg: "oklch(94% 0.03 260)" },
  email: { label: "Email", letter: "E", fg: "oklch(55% 0.13 75)", bg: "oklch(94% 0.04 75)" },
  linkedin: { label: "LinkedIn", letter: "in", fg: "oklch(52% 0.09 205)", bg: "oklch(94% 0.03 205)" },
};

export const STATUS_LABEL: Record<Status, string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  published: "Published",
};

export function statusDotColor(status: Status): string {
  if (status === "draft") return GRAY.mutedLighter;
  if (status === "scheduled") return GRAY.scheduledDot;
  return ACCENT;
}

export function pillStyle(active: boolean): CSSProperties {
  return {
    border: `1px solid ${active ? ACCENT : GRAY.border}`,
    background: active ? ACCENT_SOFT : "#fff",
    color: active ? ACCENT : "oklch(40% 0.01 250)",
    borderRadius: 7,
    padding: "6px 12px",
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
  };
}

export function selectStyle(): CSSProperties {
  return {
    appearance: "none",
    WebkitAppearance: "none",
    border: `1px solid ${GRAY.border}`,
    background: "#fff",
    color: "oklch(40% 0.01 250)",
    borderRadius: 8,
    padding: "8px 30px 8px 12px",
    fontSize: 12.5,
    fontWeight: 600,
    cursor: "pointer",
  };
}

export function toggleBtnStyle(active: boolean): CSSProperties {
  return {
    background: active ? "#fff" : "transparent",
    color: active ? GRAY.text : GRAY.muted,
    borderRadius: 6,
    padding: "6px 14px",
    fontSize: 12.5,
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: active ? "0 1px 2px oklch(20% 0.01 250 / 0.08)" : "none",
  };
}
