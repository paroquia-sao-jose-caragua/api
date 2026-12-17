import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryNoticesDAF } from '../../database/in-memory-notices-daf';
import { ListNoticesUseCase } from '@/use-cases/notices/list-notices';

let noticesDaf: InMemoryNoticesDAF;
let sut: ListNoticesUseCase;

describe('List Notices Use Case', () => {
  beforeEach(() => {
    noticesDaf = new InMemoryNoticesDAF();
    sut = new ListNoticesUseCase(noticesDaf);
  });

  it('should list all notices ordered by sortOrder asc then createdAt desc', async () => {
    await noticesDaf.create({
      id: 'notice-1',
      scope: 'parish',
      title: 'Segundo na ordem',
      summary: 'Resumo 1',
      description: 'Desc',
      category: 'Comunicado',
      imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      sortOrder: 1,
      coverImageId: null,
      coverPosition: 'center',
      featured: false,
      active: true,
      startsAt: '2026-11-20T03:00:00.000Z',
      endsAt: '2026-12-20T02:59:59.000Z',
      createdAt: '2026-11-20T10:00:00.000Z',
    });

    await noticesDaf.create({
      id: 'notice-2',
      scope: 'diocesan',
      title: 'Primeiro na ordem',
      summary: 'Resumo 2',
      description: 'Desc',
      category: 'Urgente',
      imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      sortOrder: 0,
      coverImageId: null,
      coverPosition: 'center',
      featured: false,
      active: false,
      startsAt: '2026-11-10T03:00:00.000Z',
      endsAt: '2026-12-10T02:59:59.000Z',
      createdAt: '2026-11-10T10:00:00.000Z',
    });

    const { notices } = await sut.execute();
    expect(notices).toHaveLength(2);
    expect(notices[0].id).toBe('notice-2');
    expect(notices[1].id).toBe('notice-1');
  });
});
