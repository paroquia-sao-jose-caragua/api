import type { Notice, NoticeScope } from '@/entities/notice';
import type { NoticesDAF } from '@/services/database/notices-daf';
import type { AttachmentsDAF } from '@/services/database/attachments-daf';
import { AttachmentNotFoundError } from '../errors/attachment-not-found-error';
import { ResourceNotFoundError } from '../errors/resource-not-found-error';

const ACCEPTED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface EditNoticeRequest {
  id: string;
  scope?: NoticeScope;
  title: string;
  summary: string;
  description: string;
  category: string;
  imageId: string;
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

    if (request.imageId !== existing.imageId) {
      const image = await this.attachmentsDaf.findById(request.imageId);
      if (!image) {
        throw new AttachmentNotFoundError();
      }
      if (!ACCEPTED_IMAGE_MIME_TYPES.includes(image.mimeType)) {
        throw new Error('INVALID_NOTICE_IMAGE_FORMAT');
      }
      await this.attachmentsDaf.save(image.id, { status: 'attached' });
      if (existing.imageId) {
        await this.attachmentsDaf.save(existing.imageId, { status: 'deleted' });
      }
    }

    const updated: Notice = {
      ...existing,
      scope: request.scope ?? existing.scope,
      title: request.title,
      summary: request.summary,
      description: request.description,
      category: request.category,
      imageId: request.imageId,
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
}
