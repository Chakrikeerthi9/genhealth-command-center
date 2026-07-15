import type { Channel, Status } from "../lib/types";

export interface SeedItem {
  title: string;
  channel: Channel;
  status: Status;
  scheduled_date: string | null; // YYYY-MM-DD or null
  body: string;
  created_by: string;
}

// TODO: replace title/body below with the real GenHealth content pieces.
export const SEED_ITEMS: SeedItem[] = [
  {
    title: "TODO: LinkedIn post title",
    channel: "linkedin",
    status: "draft",
    scheduled_date: null,
    body: "TODO: paste the real LinkedIn post copy here.",
    created_by: "seed@genhealth.com",
  },
  {
    title: "TODO: Email blurb subject",
    channel: "email",
    status: "draft",
    scheduled_date: null,
    body: "TODO: paste the real email blurb copy here.",
    created_by: "seed@genhealth.com",
  },
  {
    title: "TODO: Blog outline title",
    channel: "blog",
    status: "draft",
    scheduled_date: null,
    body: "TODO: paste the real blog outline here.",
    created_by: "seed@genhealth.com",
  },
];
