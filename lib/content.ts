import { getSql } from "./db";
import type { ContentItem, CreateContentInput, UpdateContentInput } from "./types";

export async function listContent(): Promise<ContentItem[]> {
  const sql = getSql();
  const rows = await sql<ContentItem[]>`
    select id, title, channel, status, scheduled_date, body,
           created_by, last_edited_by, updated_at
    from content
    order by updated_at desc
  `;
  return rows.map(normalizeDates);
}

export async function createContent(input: CreateContentInput): Promise<ContentItem> {
  const sql = getSql();
  const [row] = await sql<ContentItem[]>`
    insert into content (title, channel, status, scheduled_date, body, created_by, updated_at)
    values (${input.title}, ${input.channel}, ${input.status}, ${input.scheduled_date},
            ${input.body}, ${input.created_by}, now())
    returning id, title, channel, status, scheduled_date, body, created_by, last_edited_by, updated_at
  `;
  return normalizeDates(row);
}

export async function updateContent(id: string, input: UpdateContentInput): Promise<ContentItem | null> {
  const sql = getSql();
  const [row] = await sql<ContentItem[]>`
    update content
    set title = ${input.title},
        channel = ${input.channel},
        status = ${input.status},
        scheduled_date = ${input.scheduled_date},
        body = ${input.body},
        last_edited_by = ${input.last_edited_by},
        updated_at = now()
    where id = ${id}
    returning id, title, channel, status, scheduled_date, body, created_by, last_edited_by, updated_at
  `;
  return row ? normalizeDates(row) : null;
}

export async function deleteContent(id: string): Promise<boolean> {
  const sql = getSql();
  const rows = await sql`delete from content where id = ${id} returning id`;
  return rows.length > 0;
}

// postgres.js returns `date` columns as JS Date objects; normalize to
// YYYY-MM-DD strings so the API/UI only ever deal with plain ISO dates.
function normalizeDates(row: ContentItem): ContentItem {
  return {
    ...row,
    scheduled_date: row.scheduled_date
      ? new Date(row.scheduled_date).toISOString().slice(0, 10)
      : null,
    updated_at: new Date(row.updated_at).toISOString(),
  };
}
