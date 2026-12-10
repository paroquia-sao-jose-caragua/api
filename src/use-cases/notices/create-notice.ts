import type { Notice, NoticeScope } from '@/entities/notice';
import type { NoticesDAF } from '@/services/database/notices-daf';
import type { AttachmentsDAF } from '@/services/database/attachments-daf';
import { AttachmentNotFoundError } from '../errors/attachment-not-found-error';
import { ulid } from 'serverless-crypto-utils/id-generation';

const ACCEPTED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface CreateNoticeRequest {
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

interface CreateNoticeResponse {
  notice: Notice;
}

export class CreateNoticeUseCase {
  constructor(
    private noticesDaf: NoticesDAF,
    private attachmentsDaf: AttachmentsDAF,
  ) {}

  async execute(request: CreateNoticeRequest): Promise<CreateNoticeResponse> {
    const image = await this.attachmentsDaf.findById(request.imageId);
    if (!image) {
      throw new AttachmentNotFoundError();
    }

    if (!ACCEPTED_IMAGE_MIME_TYPES.includes(image.mimeType)) {
      throw new Error('INVALID_NOTICE_IMAGE_FORMAT');
    }

    if (new Date(request.endsAt) <= new Date(request.startsAt)) {
      throw new Error('INVALID_NOTICE_PERIOD');
    }

    await this.attachmentsDaf.save(image.id, { status: 'attached' });

    const notice: Notice = {
      id: ulid(),
      scope: request.scope ?? 'parish',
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
      sortOrder: request.sortOrder ?? 0,
      active: request.active ?? true,
      startsAt: request.startsAt,
      endsAt: request.endsAt,
      createdAt: new Date().toISOString(),
    };

    await this.noticesDaf.create(notice);

    return { notice };
  }
}
