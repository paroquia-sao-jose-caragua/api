import { beforeEach, describe, expect, it } from 'vitest';
import { AttachmentNotFoundError } from '@/use-cases/errors/attachment-not-found-error';
import { CreateNoticeUseCase } from '@/use-cases/notices/create-notice';
import { EditNoticeUseCase } from '@/use-cases/notices/edit-notice';
import { InMemoryAttachmentsDAF } from '../../database/in-memory-attachments-daf';
import { InMemoryNoticesDAF } from '../../database/in-memory-notices-daf';
import { makeAttachment } from '../../factories/make-attachment';

let attachmentsDaf: InMemoryAttachmentsDAF;
let createNotice: CreateNoticeUseCase;
let editNotice: EditNoticeUseCase;

const data = {
  title: 'Aviso',
  summary: 'Resumo',
  description: 'Descrição',
  category: 'Comunicado',
  startsAt: '2026-12-01T03:00:00.000Z',
  endsAt: '2026-12-20T02:59:59.000Z',
};

async function addImage(id: string) {
  await attachmentsDaf.create(makeAttachment({ id, userId: 'user-1' }));
}

async function statusOf(id: string) {
  return (await attachmentsDaf.findById(id))?.status;
}

describe('Notice images', () => {
  beforeEach(() => {
    const noticesDaf = new InMemoryNoticesDAF();
    attachmentsDaf = new InMemoryAttachmentsDAF();
    createNotice = new CreateNoticeUseCase(noticesDaf, attachmentsDaf);
    editNotice = new EditNoticeUseCase(noticesDaf, attachmentsDaf);
  });

  it('should create a notice without any image', async () => {
    const { notice } = await createNotice.execute(data);

    expect(notice.imageId).toBe('');
    expect(notice.coverImageId).toBeNull();
    expect(notice.coverPosition).toBe('center');
    expect(notice.featured).toBe(false);
  });

  it('should keep the new fields when they are not sent on edit', async () => {
    await addImage('cover');
    const { notice } = await createNotice.execute({
      ...data,
      coverImageId: 'cover',
      coverPosition: 'top',
      featured: true,
    });

    const edited = await editNotice.execute({ id: notice.id, ...data });

    expect(edited.notice.coverImageId).toBe('cover');
    expect(edited.notice.coverPosition).toBe('top');
    expect(edited.notice.featured).toBe(true);
    expect(await statusOf('cover')).toBe('attached');
  });

  it('should remove the artwork and discard its attachment', async () => {
    await addImage('art');
    const { notice } = await createNotice.execute({ ...data, imageId: 'art' });

    const edited = await editNotice.execute({
      id: notice.id,
      ...data,
      imageId: '',
    });

    expect(edited.notice.imageId).toBe('');
    expect(await statusOf('art')).toBe('deleted');
  });

  it('should not discard an attachment still used by the other field', async () => {
    await addImage('shared');
    const { notice } = await createNotice.execute({
      ...data,
      imageId: 'shared',
      coverImageId: 'shared',
    });

    await editNotice.execute({ id: notice.id, ...data, coverImageId: null });

    expect(await statusOf('shared')).toBe('attached');
  });

  it('should not change any attachment when one of them is invalid', async () => {
    await addImage('art');

    await expect(() =>
      createNotice.execute({
        ...data,
        imageId: 'art',
        coverImageId: 'missing',
      }),
    ).rejects.toBeInstanceOf(AttachmentNotFoundError);

    expect(await statusOf('art')).toBe('pending');
  });
});
