import type {
  Notice,
  NoticeCoverPosition,
  NoticeScope,
} from '@/entities/notice';
import type { NoticesDAF } from '@/services/database/notices-daf';
import type { AttachmentsDAF } from '@/services/database/attachments-daf';
import { ResourceNotFoundError } from '../errors/resource-not-found-error';
import { assertNoticeImage } from './assert-notice-image';

interface EditNoticeRequest {
  id: string;
  scope?: NoticeScope;
  title: string;
  summary: string;
  description: string;
  category: string;
  imageId?: string | null;
  coverImageId?: string | null;
  coverPosition?: NoticeCoverPosition;
  featured?: boolean;
  actionText?: string | null;
  actionUrl?: string | null;
  eventDate?: string | null;
  eventTime?: string | null;
  eventLocation?: string | null;
  sortOrder?: number;
  active?: boolean;
  startsAt: string;
  endsAt: string;
}

interface EditNoticeResponse {
  notice: Notice;
}

export class EditNoticeUseCase {
  constructor(
    private noticesDaf: NoticesDAF,
    private attachmentsDaf: AttachmentsDAF,
  ) {}

  async execute(request: EditNoticeRequest): Promise<EditNoticeResponse> {
    const existing = await this.noticesDaf.findById(request.id);
    if (!existing) {
      throw new ResourceNotFoundError();
    }

    if (new Date(request.endsAt) <= new Date(request.startsAt)) {
      throw new Error('INVALID_NOTICE_PERIOD');
    }

    // undefined mantém a imagem atual; '' ou null removem
    const imageId =
      request.imageId === undefined ? existing.imageId : request.imageId || '';
    const coverImageId =
      request.coverImageId === undefined
        ? existing.coverImageId
        : request.coverImageId || null;

    await this.replaceAttachments(
      [existing.imageId, existing.coverImageId],
      [imageId, coverImageId],
    );

    const updated: Notice = {
      ...existing,
      scope: request.scope ?? existing.scope,
      title: request.title,
      summary: request.summary,
      description: request.description,
      category: request.category,
      imageId,
      coverImageId,
      coverPosition: request.coverPosition ?? existing.coverPosition,
      featured: request.featured ?? existing.featured,
      actionText: request.actionText ?? null,
      actionUrl: request.actionUrl ?? null,
      eventDate: request.eventDate ?? null,
      eventTime: request.eventTime ?? null,
      eventLocation: request.eventLocation ?? null,
      sortOrder: request.sortOrder ?? existing.sortOrder,
      active: request.active ?? existing.active,
      startsAt: request.startsAt,
      endsAt: request.endsAt,
      updatedAt: new Date().toISOString(),
    };

    await this.noticesDaf.save(updated);

    return { notice: updated };
  }

  private async replaceAttachments(
    current: (string | null)[],
    next: (string | null)[],
  ): Promise<void> {
    const currentIds = current.filter((id): id is string => Boolean(id));
    const nextIds = next.filter((id): id is string => Boolean(id));
    const added = nextIds.filter((id) => !currentIds.includes(id));
    // Só descarta o que nenhum dos dois campos usa mais
    const removed = currentIds.filter((id) => !nextIds.includes(id));

    for (const id of added) {
      await assertNoticeImage(this.attachmentsDaf, id);
    }
    for (const id of added) {
      await this.attachmentsDaf.save(id, { status: 'attached' });
    }
    for (const id of removed) {
      await this.attachmentsDaf.save(id, { status: 'deleted' });
    }
  }
}
