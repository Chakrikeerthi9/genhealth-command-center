-- Mini Marketing Command Center — schema
-- Run this once in the Supabase SQL editor (or via `psql` against the
-- non-pooled/direct connection string — DDL should not go through pgbouncer).

create extension if not exists pgcrypto;

do $$ begin
  create type content_channel as enum ('blog', 'linkedin', 'email');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type content_status as enum ('draft', 'scheduled', 'published');
exception when duplicate_object then null;
end $$;

create table if not exists content (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  channel content_channel not null,
  status content_status not null default 'draft',
  scheduled_date date,
  body text not null default '',
  created_by text not null,
  last_edited_by text,
  updated_at timestamptz not null default now()
);

create index if not exists content_status_idx on content (status);
create index if not exists content_scheduled_date_idx on content (scheduled_date);
