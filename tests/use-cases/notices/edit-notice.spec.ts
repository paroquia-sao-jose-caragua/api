import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryNoticesDAF } from '../../database/in-memory-notices-daf';
import { InMemoryAttachmentsDAF } from '../../database/in-memory-attachments-daf';
import { EditNoticeUseCase } from '@/use-cases/notices/edit-notice';
import { ResourceNotFoundError } from '@/use-cases/errors/resource-not-found-error';
import { AttachmentNotFoundError } from '@/use-cases/errors/attachment-not-found-error';

let noticesDaf: InMemoryNoticesDAF;
let attachmentsDaf: InMemoryAttachmentsDAF;
let sut: EditNoticeUseCase;

describe('Edit Notice Use Case', () => {
  beforeEach(() => {
    noticesDaf = new InMemoryNoticesDAF();
    attachmentsDaf = new InMemoryAttachmentsDAF();
    sut = new EditNoticeUseCase(noticesDaf, attachmentsDaf);
  });

  it('should edit an existing notice', async () => {
    await noticesDaf.create({
      id: 'notice-1',
      scope: 'parish',
      title: 'Título antigo',
      summary: 'Resumo antigo',
      description: 'Descrição antiga',
      category: 'Comunicado',
      imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      sortOrder: 0,
      coverImageId: null,
      coverPosition: 'center',
      featured: false,
      active: true,
      startsAt: '2026-12-01T03:00:00.000Z',
      endsAt: '2026-12-20T02:59:59.000Z',
      createdAt: new Date().toISOString(),
    });

    const { notice } = await sut.execute({
      id: 'notice-1',
      title: 'Título atualizado',
      summary: 'Resumo atualizado',
      description: 'Descrição atualizada',
      category: 'Catequese',
      imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      sortOrder: 2,
      startsAt: '2026-12-01T03:00:00.000Z',
      endsAt: '2026-12-25T02:59:59.000Z',
    });

    expect(notice.title).toBe('Título atualizado');
    expect(notice.category).toBe('Catequese');
    expect(notice.sortOrder).toBe(2);
    expect(notice.updatedAt).toEqual(expect.any(String));
  });

  it('should throw ResourceNotFoundError if notice does not exist', async () => {
    await expect(() =>
      sut.execute({
        id: 'non-existent',
        title: 'Título',
        summary: 'Resumo',
        description: 'Descrição',
        category: 'Comunicado',
        imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
        startsAt: '2026-12-01T03:00:00.000Z',
        endsAt: '2026-12-20T02:59:59.000Z',
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it('should throw AttachmentNotFoundError if new imageId does not exist', async () => {
    await noticesDaf.create({
      id: 'notice-1',
      scope: 'parish',
      title: 'Título',
      summary: 'Resumo',
      description: 'Descrição',
      category: 'Comunicado',
      imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      sortOrder: 0,
      coverImageId: null,
      coverPosition: 'center',
      featured: false,
      active: true,
      startsAt: '2026-12-01T03:00:00.000Z',
      endsAt: '2026-12-20T02:59:59.000Z',
      createdAt: new Date().toISOString(),
    });

    await expect(() =>
      sut.execute({
        id: 'notice-1',
        title: 'Título',
        summary: 'Resumo',
        description: 'Descrição',
        category: 'Comunicado',
        imageId: 'missing-image-id',
        startsAt: '2026-12-01T03:00:00.000Z',
        endsAt: '2026-12-20T02:59:59.000Z',
      }),
    ).rejects.toBeInstanceOf(AttachmentNotFoundError);
  });
});
