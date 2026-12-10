import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryNoticesDAF } from '../../database/in-memory-notices-daf';
import { InMemoryAttachmentsDAF } from '../../database/in-memory-attachments-daf';
import { CreateNoticeUseCase } from '@/use-cases/notices/create-notice';
import { AttachmentNotFoundError } from '@/use-cases/errors/attachment-not-found-error';

let noticesDaf: InMemoryNoticesDAF;
let attachmentsDaf: InMemoryAttachmentsDAF;
let sut: CreateNoticeUseCase;

describe('Create Notice Use Case', () => {
  beforeEach(() => {
    noticesDaf = new InMemoryNoticesDAF();
    attachmentsDaf = new InMemoryAttachmentsDAF();
    sut = new CreateNoticeUseCase(noticesDaf, attachmentsDaf);
  });

  it('should create a notice with an attachment image and mark it attached', async () => {
    await attachmentsDaf.create({
      id: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      filename: 'cartaz.png',
      mimeType: 'image/png',
      userId: 'user-1',
      storageProvider: 'r2',
      status: 'pending',
      uploadedAt: new Date().toISOString(),
    });

    const { notice } = await sut.execute({
      scope: 'diocesan',
      title: 'Festa de São José',
      summary: 'Programação completa da novena e festa.',
      description: 'Programação completa da novena.',
      category: 'Festa',
      imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      eventDate: '19 de março',
      eventTime: '19h30',
      startsAt: '2026-12-01T03:00:00.000Z',
      endsAt: '2026-12-20T02:59:59.000Z',
    });

    expect(notice.imageId).toBe('01ARZ3NDEKTSV4RRFFQ69G5FAV');
    expect(notice.scope).toBe('diocesan');
    expect(notice.category).toBe('Festa');
    expect(notice.eventDate).toBe('19 de março');
    expect(notice.eventTime).toBe('19h30');
    const attachment = await attachmentsDaf.findById('01ARZ3NDEKTSV4RRFFQ69G5FAV');
    expect(attachment?.status).toBe('attached');
  });

  it('should reject invalid display period when endsAt <= startsAt', async () => {
    await attachmentsDaf.create({
      id: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      filename: 'cartaz.png',
      mimeType: 'image/png',
      userId: 'user-1',
      storageProvider: 'r2',
      status: 'pending',
      uploadedAt: new Date().toISOString(),
    });

    await expect(() =>
      sut.execute({
        title: 'Aviso inválido',
        summary: 'Resumo do aviso',
        description: 'Descrição do aviso.',
        category: 'Comunicado',
        imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
        startsAt: '2026-12-10T10:00:00.000Z',
        endsAt: '2026-12-09T10:00:00.000Z',
      }),
    ).rejects.toThrow('INVALID_NOTICE_PERIOD');
  });

  it('should reject unsupported image mimeType', async () => {
    await attachmentsDaf.create({
      id: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      filename: 'documento.pdf',
      mimeType: 'application/pdf',
      userId: 'user-1',
      storageProvider: 'r2',
      status: 'pending',
      uploadedAt: new Date().toISOString(),
    });

    await expect(() =>
      sut.execute({
        title: 'Aviso com PDF',
        summary: 'Resumo do aviso',
        description: 'Descrição do aviso.',
        category: 'Comunicado',
        imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
        startsAt: '2026-12-01T03:00:00.000Z',
        endsAt: '2026-12-20T02:59:59.000Z',
      }),
    ).rejects.toThrow('INVALID_NOTICE_IMAGE_FORMAT');
  });

  it('should throw AttachmentNotFoundError when imageId does not exist', async () => {
    await expect(() =>
      sut.execute({
        title: 'Aviso com imagem inválida',
        summary: 'Resumo do aviso',
        description: 'Descrição do aviso.',
        category: 'Comunicado',
        imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
        startsAt: '2026-12-01T03:00:00.000Z',
        endsAt: '2026-12-20T02:59:59.000Z',
      }),
    ).rejects.toBeInstanceOf(AttachmentNotFoundError);
  });
});
