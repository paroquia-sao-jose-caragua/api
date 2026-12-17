import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryNoticesDAF } from '../../database/in-memory-notices-daf';
import { ReorderNoticesUseCase } from '@/use-cases/notices/reorder-notices';
import { ListActiveNoticesUseCase } from '@/use-cases/notices/list-active-notices';

let noticesDaf: InMemoryNoticesDAF;
let sut: ReorderNoticesUseCase;
let listActive: ListActiveNoticesUseCase;

describe('Reorder Notices Use Case', () => {
  beforeEach(() => {
    noticesDaf = new InMemoryNoticesDAF();
    sut = new ReorderNoticesUseCase(noticesDaf);
    listActive = new ListActiveNoticesUseCase(noticesDaf);
  });

  it('should reorder notices and reflect new order in active listing', async () => {
    const past = new Date(Date.now() - 86400000).toISOString();
    const future = new Date(Date.now() + 86400000).toISOString();

    await noticesDaf.create({
      id: 'notice-a',
      scope: 'parish',
      title: 'Aviso A',
      summary: 'Resumo A',
      description: 'Desc A',
      category: 'Comunicado',
      imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      sortOrder: 0,
      coverImageId: null,
      coverPosition: 'center',
      featured: false,
      active: true,
      startsAt: past,
      endsAt: future,
      createdAt: '2026-12-01T10:00:00.000Z',
    });

    await noticesDaf.create({
      id: 'notice-b',
      scope: 'diocesan',
      title: 'Aviso B',
      summary: 'Resumo B',
      description: 'Desc B',
      category: 'Catequese',
      imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      sortOrder: 1,
      coverImageId: null,
      coverPosition: 'center',
      featured: false,
      active: true,
      startsAt: past,
      endsAt: future,
      createdAt: '2026-12-02T10:00:00.000Z',
    });

    await noticesDaf.create({
      id: 'notice-c',
      scope: 'parish',
      title: 'Aviso C',
      summary: 'Resumo C',
      description: 'Desc C',
      category: 'Festa',
      imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      sortOrder: 2,
      coverImageId: null,
      coverPosition: 'center',
      featured: false,
      active: true,
      startsAt: past,
      endsAt: future,
      createdAt: '2026-12-03T10:00:00.000Z',
    });

    await sut.execute(['notice-c', 'notice-a', 'notice-b']);

    const { notices } = await listActive.execute();
    expect(notices.map((n) => n.id)).toEqual([
      'notice-c',
      'notice-a',
      'notice-b',
    ]);
  });
});
