import type { AttachmentsDAF } from '@/services/database/attachments-daf';
import { AttachmentNotFoundError } from '../errors/attachment-not-found-error';

const ACCEPTED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Garante que o anexo existe e é uma imagem aceita para avisos. */
export async function assertNoticeImage(
  attachmentsDaf: AttachmentsDAF,
  attachmentId: string,
): Promise<void> {
  const attachment = await attachmentsDaf.findById(attachmentId);
  if (!attachment) {
    throw new AttachmentNotFoundError();
  }

  if (!ACCEPTED_IMAGE_MIME_TYPES.includes(attachment.mimeType)) {
    throw new Error('INVALID_NOTICE_IMAGE_FORMAT');
  }
}
