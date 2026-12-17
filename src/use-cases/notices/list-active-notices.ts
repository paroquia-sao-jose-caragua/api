import type { Notice } from '@/entities/notice';
import type { NoticesDAF } from '@/services/database/notices-daf';

export class ListActiveNoticesUseCase {
  constructor(private noticesDaf: NoticesDAF) {}

  async execute(): Promise<{
    notices: Notice[];
    featuredId: string | null;
  }> {
    const notices = await this.noticesDaf.findActive();
    return { notices, featuredId: this.pickFeatured(notices)?.id ?? null };
  }

  /**
   * O destaque marcado, se estiver visível; senão, o publicado mais
   * recentemente. É calculado na leitura e nunca gravado.
   */
  private pickFeatured(notices: Notice[]): Notice | undefined {
    const marked = notices.find((notice) => notice.featured);
    if (marked) return marked;

    // Cópia: `sort` alteraria a ordem manual devolvida na lista
    return [...notices].sort(
      (a, b) =>
        b.startsAt.localeCompare(a.startsAt) ||
        b.createdAt.localeCompare(a.createdAt),
    )[0];
  }
}
