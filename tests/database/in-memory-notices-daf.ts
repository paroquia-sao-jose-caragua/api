import type { Notice } from '@/entities/notice';
import type { NoticesDAF } from '@/services/database/notices-daf';

export class InMemoryNoticesDAF implements NoticesDAF {
  public items: Notice[] = [];

  private sortNotices(list: Notice[]): Notice[] {
    return [...list].sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }

  private unsetOtherFeatured(notice: Notice): void {
    if (!notice.featured) return;
    this.items = this.items.map((item) =>
      item.id === notice.id ? item : { ...item, featured: false },
    );
  }

  async findById(id: string): Promise<Notice | null> {
    const notice = this.items.find((item) => item.id === id);
    return notice ?? null;
  }

  async findAll(): Promise<Notice[]> {
    return this.sortNotices(this.items);
  }

  async findActive(): Promise<Notice[]> {
    const now = new Date().toISOString();
    const active = this.items.filter((item) => {
      if (!item.active) return false;
      if (item.startsAt && item.startsAt > now) return false;
      if (item.endsAt && item.endsAt < now) return false;
      return true;
    });
    return this.sortNotices(active);
  }

  async create(notice: Notice): Promise<void> {
    this.unsetOtherFeatured(notice);
    this.items.push(notice);
  }

  async save(notice: Notice): Promise<void> {
    const index = this.items.findIndex((item) => item.id === notice.id);
    if (index >= 0) {
      this.unsetOtherFeatured(notice);
      this.items[index] = notice;
    }
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((item) => item.id !== id);
  }

  async reorder(orderedIds: string[]): Promise<void> {
    const now = new Date().toISOString();
    orderedIds.forEach((id, index) => {
      const item = this.items.find((n) => n.id === id);
      if (item) {
        item.sortOrder = index;
        item.updatedAt = now;
      }
    });
  }
}
