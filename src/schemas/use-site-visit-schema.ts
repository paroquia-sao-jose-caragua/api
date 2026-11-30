import { z } from 'zod';

export const useRegisterSiteVisitSchema = () =>
  z.object({
    entryPath: z.string().max(200).optional(),
  });

export const siteVisitPeriodSchema = z.enum([
  'today',
  'yesterday',
  '7d',
  '14d',
  '30d',
]);

export type SiteVisitPeriod = z.infer<typeof siteVisitPeriodSchema>;

export const useGetSiteVisitStatsQuerySchema = () =>
  z.object({
    days: z.coerce.number().int().min(1).max(90).optional(),
    period: siteVisitPeriodSchema.optional(),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
  });
