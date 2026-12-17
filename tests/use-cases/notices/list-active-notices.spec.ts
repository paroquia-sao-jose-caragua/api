import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryNoticesDAF } from '../../database/in-memory-notices-daf';
import { ListActiveNoticesUseCase } from '@/use-cases/notices/list-active-notices';

let noticesDaf: InMemoryNoticesDAF;
let sut: ListActiveNoticesUseCase;

describe('List Active Notices Use Case', () => {
  beforeEach(() => {
    noticesDaf = new InMemoryNoticesDAF();
    sut = new ListActiveNoticesUseCase(noticesDaf);
  });

  it('should return only active notices within valid schedule window', async () => {
    const past = new Date(Date.now() - 86400000).toISOString();
    const future = new Date(Date.now() + 86400000).toISOString();

    await noticesDaf.create({
      id: 'active-valid',
      scope: 'parish',
      title: 'Aviso ativo',
      summary: 'Resumo ativo',
      description: 'Válido',
      category: 'Comunicado',
      imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      sortOrder: 0,
      coverImageId: null,
      coverPosition: 'center',
      featured: false,
      active: true,
      startsAt: past,
      endsAt: future,
      createdAt: new Date().toISOString(),
    });

    await noticesDaf.create({
      id: 'inactive',
      scope: 'parish',
      title: 'Aviso inativo',
      summary: 'Resumo inativo',
      description: 'Inativo',
      category: 'Comunicado',
      imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      pinned: false,
      active: false,
      startsAt: past,
      endsAt: future,
      createdAt: new Date().toISOString(),
    });

    await noticesDaf.create({
      id: 'expired',
      scope: 'parish',
      title: 'Aviso expirado',
      summary: 'Resumo expirado',
      description: 'Expirado',
      category: 'Urgente',
      imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      sortOrder: 1,
      coverImageId: null,
      coverPosition: 'center',
      featured: false,
      active: true,
      startsAt: new Date(Date.now() - 172800000).toISOString(),
      endsAt: past,
      createdAt: new Date().toISOString(),
    });

    await noticesDaf.create({
      id: 'scheduled',
      scope: 'parish',
      title: 'Aviso futuro',
      summary: 'Resumo futuro',
      description: 'Agendado',
      category: 'Solenidade',
      imageId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      sortOrder: 0,
      coverImageId: null,
      coverPosition: 'center',
      featured: false,
      active: true,
      startsAt: future,
      endsAt: new Date(Date.now() + 172800000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    const { notices } = await sut.execute();
    expect(notices).toHaveLength(1);
    expect(notices[0].id).toBe('active-valid');
  });
});
