import type {
  Notice,
  NoticeCoverPosition,
  NoticeScope,
} from '@/entities/notice';
import type { NoticesDAF } from '@/services/database/notices-daf';
import type { AttachmentsDAF } from '@/services/database/attachments-daf';
import { assertNoticeImage } from './assert-notice-image';
import { ulid } from 'serverless-crypto-utils/id-generation';

interface CreateNoticeRequest {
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

interface CreateNoticeResponse {
  notice: Notice;
}

export class CreateNoticeUseCase {
  constructor(
    private noticesDaf: NoticesDAF,
    private attachmentsDaf: AttachmentsDAF,
  ) {}

  async execute(request: CreateNoticeRequest): Promise<CreateNoticeResponse> {
    if (new Date(request.endsAt) <= new Date(request.startsAt)) {
      throw new Error('INVALID_NOTICE_PERIOD');
    }

    const imageId = request.imageId || '';
    const coverImageId = request.coverImageId || null;
    const attachmentIds = [imageId, coverImageId].filter((id): id is string =>
      Boolean(id),
    );

    // Valida todas antes de alterar qualquer uma
    for (const id of attachmentIds) {
      await assertNoticeImage(this.attachmentsDaf, id);
    }
    for (const id of attachmentIds) {
      await this.attachmentsDaf.save(id, { status: 'attached' });
    }

    const notice: Notice = {
      id: ulid(),
      scope: request.scope ?? 'parish',
      title: request.title,
      summary: request.summary,
      description: request.description,
      category: request.category,
      imageId,
      coverImageId,
      coverPosition: request.coverPosition ?? 'center',
      featured: request.featured ?? false,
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
