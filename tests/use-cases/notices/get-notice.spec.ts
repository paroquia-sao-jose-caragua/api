import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryNoticesDAF } from '../../database/in-memory-notices-daf';
import { GetNoticeUseCase } from '@/use-cases/notices/get-notice';
import { ResourceNotFoundError } from '@/use-cases/errors/resource-not-found-error';

let noticesDaf: InMemoryNoticesDAF;
let sut: GetNoticeUseCase;

describe('Get Notice Use Case', () => {
  beforeEach(() => {
    noticesDaf = new InMemoryNoticesDAF();
    sut = new GetNoticeUseCase(noticesDaf);
  });

  it('should return an existing notice', async () => {
    await noticesDaf.create({
      id: 'notice-1',
      scope: 'parish',
      title: 'Aviso Paroquial',
      summary: 'Resumo do aviso',
      description: 'Detalhes completos',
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

    const { notice } = await sut.execute('notice-1');
    expect(notice.id).toBe('notice-1');
    expect(notice.title).toBe('Aviso Paroquial');
  });

  it('should throw ResourceNotFoundError if notice does not exist', async () => {
    await expect(() => sut.execute('non-existent')).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
