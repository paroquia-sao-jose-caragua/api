import { D1NoticesDAF } from '@/services/database/d1/d1-notices-daf';
import { ReorderNoticesUseCase } from '@/use-cases/notices/reorder-notices';

export function makeReorderNoticesUseCase(c: DomainContext) {
  const noticesDaf = new D1NoticesDAF(c.env.DB);
  return new ReorderNoticesUseCase(noticesDaf);
}
