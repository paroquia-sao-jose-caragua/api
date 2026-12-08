import type { NoticesDAF } from '@/services/database/notices-daf';

export class ReorderNoticesUseCase {
  constructor(private noticesDaf: NoticesDAF) {}

  async execute(orderedIds: string[]): Promise<void> {
    await this.noticesDaf.reorder(orderedIds);
  }
}
