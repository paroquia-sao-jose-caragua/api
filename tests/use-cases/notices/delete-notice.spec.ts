import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryNoticesDAF } from '../../database/in-memory-notices-daf';
import { DeleteNoticeUseCase } from '@/use-cases/notices/delete-notice';
import { ResourceNotFoundError } from '@/use-cases/errors/resource-not-found-error';

let noticesDaf: InMemoryNoticesDAF;
let sut: DeleteNoticeUseCase;

describe('Delete Notice Use Case', () => {
  beforeEach(() => {
    noticesDaf = new InMemoryNoticesDAF();
    sut = new DeleteNoticeUseCase(noticesDaf);
  });

  it('should delete an existing notice', async () => {
    await noticesDaf.create({
      id: 'notice-1',
      scope: 'parish',
      title: 'Aviso',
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

    await sut.execute('notice-1');
    expect(noticesDaf.items).toHaveLength(0);
  });

  it('should throw ResourceNotFoundError if notice does not exist', async () => {
    await expect(() => sut.execute('non-existent')).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
