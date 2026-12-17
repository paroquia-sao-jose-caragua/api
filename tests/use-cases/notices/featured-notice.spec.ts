import { beforeEach, describe, expect, it } from 'vitest';
import type { Notice } from '@/entities/notice';
import { ListActiveNoticesUseCase } from '@/use-cases/notices/list-active-notices';
import { InMemoryNoticesDAF } from '../../database/in-memory-notices-daf';

let noticesDaf: InMemoryNoticesDAF;
let sut: ListActiveNoticesUseCase;

function makeNotice(id: string, override: Partial<Notice> = {}): Notice {
  return {
    id,
    scope: 'parish',
    title: id,
    summary: 'Resumo',
    description: 'Descrição',
    category: 'Comunicado',
    imageId: '',
    coverImageId: null,
    coverPosition: 'center',
    sortOrder: 0,
    featured: false,
    active: true,
    startsAt: '2020-01-01T00:00:00.000Z',
    endsAt: '2999-01-01T00:00:00.000Z',
    createdAt: '2020-01-01T00:00:00.000Z',
    ...override,
  };
}

describe('Featured notice', () => {
  beforeEach(() => {
    noticesDaf = new InMemoryNoticesDAF();
    sut = new ListActiveNoticesUseCase(noticesDaf);
  });

  it('should return the marked notice even if it is not the latest', async () => {
    await noticesDaf.create(makeNotice('marked', { featured: true }));
    await noticesDaf.create(
      makeNotice('latest', { startsAt: '2021-01-01T00:00:00.000Z' }),
    );

    const { featuredId } = await sut.execute();

    expect(featuredId).toBe('marked');
  });

  it('should fall back to the latest published and keep the manual order', async () => {
    await noticesDaf.create(makeNotice('first', { sortOrder: 0 }));
    await noticesDaf.create(
      makeNotice('latest', {
        sortOrder: 1,
        startsAt: '2021-01-01T00:00:00.000Z',
      }),
    );

    const { notices, featuredId } = await sut.execute();

    expect(featuredId).toBe('latest');
    expect(notices.map((notice) => notice.id)).toEqual(['first', 'latest']);
  });

  it.each([
    ['unpublished', { active: false }],
    ['expired', { endsAt: '2020-02-01T00:00:00.000Z' }],
    ['scheduled', { startsAt: '2998-01-01T00:00:00.000Z' }],
  ])('should ignore a marked notice that is %s', async (_, override) => {
    await noticesDaf.create(
      makeNotice('hidden', { featured: true, ...override }),
    );
    await noticesDaf.create(makeNotice('visible'));

    const { featuredId } = await sut.execute();

    expect(featuredId).toBe('visible');
  });

  it('should return null when there are no visible notices', async () => {
    const { featuredId } = await sut.execute();

    expect(featuredId).toBeNull();
  });

  it('should keep only one featured notice', async () => {
    await noticesDaf.create(makeNotice('a', { featured: true }));
    await noticesDaf.create(makeNotice('b', { featured: true }));

    const { notices } = await sut.execute();

    expect(notices.filter((n) => n.featured).map((n) => n.id)).toEqual(['b']);
  });
});
