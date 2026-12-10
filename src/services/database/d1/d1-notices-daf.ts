import type { Notice, NoticeScope } from '@/entities/notice';
import type { NoticesDAF } from '../notices-daf';

type NoticeRow = {
  id: string;
  scope: NoticeScope | null;
  title: string;
  summary: string | null;
  description: string;
  category: string;
  image_id: string | null;
  action_text: string | null;
  action_url: string | null;
  event_date: string | null;
  event_time: string | null;
  event_location: string | null;
  sort_order: number;
  active: number;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  updated_at: string | null;
};

const SELECT_NOTICE_FIELDS = `
  id, scope, title, summary, description, category, image_id, action_text, action_url,
  event_date, event_time, event_location, sort_order, active, starts_at, ends_at,
  created_at, updated_at
`;

export class D1NoticesDAF implements NoticesDAF {
  private d1: D1Database;

  constructor(d1: D1Database) {
    this.d1 = d1;
  }

  private mapRowToEntity(row: NoticeRow): Notice {
    return {
      id: row.id,
      scope: row.scope || 'parish',
      title: row.title,
      summary: row.summary ?? '',
      description: row.description,
      category: row.category || 'Comunicado',
      imageId: row.image_id ?? '',
      actionText: row.action_text,
      actionUrl: row.action_url,
      eventDate: row.event_date,
      eventTime: row.event_time,
      eventLocation: row.event_location,
      sortOrder: row.sort_order ?? 0,
      active: Boolean(row.active),
      startsAt: row.starts_at ?? '',
      endsAt: row.ends_at ?? '',
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async findById(id: string): Promise<Notice | null> {
    const row = await this.d1
      .prepare(
        `SELECT ${SELECT_NOTICE_FIELDS}
         FROM notices
         WHERE id = ?`,
      )
      .bind(id)
      .first<NoticeRow>();

    if (!row) return null;
    return this.mapRowToEntity(row);
  }

  async findAll(): Promise<Notice[]> {
    const { results } = await this.d1
      .prepare(
        `SELECT ${SELECT_NOTICE_FIELDS}
         FROM notices
         ORDER BY sort_order ASC, created_at DESC`,
      )
      .all<NoticeRow>();

    return results.map((row) => this.mapRowToEntity(row));
  }

  async findActive(): Promise<Notice[]> {
    const now = new Date().toISOString();
    const { results } = await this.d1
      .prepare(
        `SELECT ${SELECT_NOTICE_FIELDS}
         FROM notices
         WHERE active = 1
           AND (starts_at IS NULL OR starts_at <= ?)
           AND (ends_at IS NULL OR ends_at >= ?)
         ORDER BY sort_order ASC, created_at DESC`,
      )
      .bind(now, now)
      .all<NoticeRow>();

    return results.map((row) => this.mapRowToEntity(row));
  }

  async create(notice: Notice): Promise<void> {
    await this.d1
      .prepare(
        `INSERT INTO notices
         (id, scope, title, summary, description, category, image_id, action_text, action_url,
          event_date, event_time, event_location, sort_order, active, starts_at, ends_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        notice.id,
        notice.scope,
        notice.title,
        notice.summary,
        notice.description,
        notice.category,
        notice.imageId,
        notice.actionText ?? null,
        notice.actionUrl ?? null,
        notice.eventDate ?? null,
        notice.eventTime ?? null,
        notice.eventLocation ?? null,
        notice.sortOrder,
        notice.active ? 1 : 0,
        notice.startsAt,
        notice.endsAt,
        notice.createdAt,
      )
      .run();
  }

  async save(notice: Notice): Promise<void> {
    await this.d1
      .prepare(
        `UPDATE notices
         SET scope = ?, title = ?, summary = ?, description = ?, category = ?, image_id = ?,
             action_text = ?, action_url = ?, event_date = ?, event_time = ?, event_location = ?,
             sort_order = ?, active = ?, starts_at = ?, ends_at = ?, updated_at = ?
         WHERE id = ?`,
      )
      .bind(
        notice.scope,
        notice.title,
        notice.summary,
        notice.description,
        notice.category,
        notice.imageId,
        notice.actionText ?? null,
        notice.actionUrl ?? null,
        notice.eventDate ?? null,
        notice.eventTime ?? null,
        notice.eventLocation ?? null,
        notice.sortOrder,
        notice.active ? 1 : 0,
        notice.startsAt,
        notice.endsAt,
        notice.updatedAt ?? new Date().toISOString(),
        notice.id,
      )
      .run();
  }

  async delete(id: string): Promise<void> {
    await this.d1.prepare('DELETE FROM notices WHERE id = ?').bind(id).run();
  }

  async reorder(orderedIds: string[]): Promise<void> {
    const now = new Date().toISOString();
    const statements = orderedIds.map((id, index) =>
      this.d1
        .prepare('UPDATE notices SET sort_order = ?, updated_at = ? WHERE id = ?')
        .bind(index, now, id),
    );

    if (statements.length > 0) {
      await this.d1.batch(statements);
    }
  }
}
