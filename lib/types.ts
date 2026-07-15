export type Channel = "blog" | "linkedin" | "email";
export type Status = "draft" | "scheduled" | "published";

export interface ContentItem {
  id: string;
  title: string;
  channel: Channel;
  status: Status;
  scheduled_date: string | null; // ISO date (YYYY-MM-DD), nullable
  body: string;
  created_by: string;
  last_edited_by: string | null;
  updated_at: string; // ISO timestamp
}

export interface CreateContentInput {
  title: string;
  channel: Channel;
  status: Status;
  scheduled_date: string | null;
  body: string;
  created_by: string;
}

export interface UpdateContentInput {
  title: string;
  channel: Channel;
  status: Status;
  scheduled_date: string | null;
  body: string;
  last_edited_by: string;
}
