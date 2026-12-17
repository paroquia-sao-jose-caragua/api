import type { TranslatorFn } from '@/dictionaries';
import * as z from 'zod';

export const useNoticeSchema = (t: TranslatorFn) => {
  return z
    .object({
      title: z
        .string()
        .trim()
        .min(1, t('required-field'))
        .max(255, t('error-max-length', { max: 255 })),
      summary: z
        .string()
        .trim()
        .min(1, t('required-field'))
        .max(500, t('error-max-length', { max: 500 })),
      description: z.string().trim().min(1, t('required-field')),
      scope: z.enum(['parish', 'diocesan']).default('parish'),
      category: z
        .string()
        .trim()
        .min(1, t('required-field'))
        .max(100, t('error-max-length', { max: 100 })),
      // '' ou null removem a imagem; campo ausente mantém a atual na edição
      imageId: z
        .union([z.ulid(), z.literal('')], t('invalid-file-id'))
        .optional()
        .nullable(),
      coverImageId: z
        .union([z.ulid(), z.literal('')], t('invalid-file-id'))
        .optional()
        .nullable(),
      coverPosition: z.enum(['top', 'center', 'bottom']).optional(),
      featured: z.boolean().optional(),
      actionText: z
        .string()
        .trim()
        .max(100, t('error-max-length', { max: 100 }))
        .optional()
        .nullable(),
      actionUrl: z
        .string()
        .trim()
        .max(500, t('error-max-length', { max: 500 }))
        .optional()
        .nullable(),
      eventDate: z
        .string()
        .trim()
        .max(100, t('error-max-length', { max: 100 }))
        .optional()
        .nullable(),
      eventTime: z
        .string()
        .trim()
        .max(50, t('error-max-length', { max: 50 }))
        .optional()
        .nullable(),
      eventLocation: z
        .string()
        .trim()
        .max(255, t('error-max-length', { max: 255 }))
        .optional()
        .nullable(),
      sortOrder: z.number().int().min(0).optional(),
      active: z.boolean().default(true),
      startsAt: z.string().datetime(t('invalid-datetime')),
      endsAt: z.string().datetime(t('invalid-datetime')),
    })
    .superRefine((data, ctx) => {
      const start = new Date(data.startsAt);
      const end = new Date(data.endsAt);

      if (
        !Number.isNaN(start.getTime()) &&
        !Number.isNaN(end.getTime()) &&
        end <= start
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('error-notice-end-before-start'),
          path: ['endsAt'],
        });
      }
    });
};

export const useReorderNoticesSchema = (t: TranslatorFn) => {
  return z.object({
    orderedIds: z.array(z.string().min(1, t('required-field'))),
  });
};
