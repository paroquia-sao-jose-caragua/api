import type { SiteVisitStats } from '@/entities/site-visit';
import type { SiteVisitPeriod } from '@/schemas/use-site-visit-schema';
import type { SiteVisitsDAF } from '@/services/database/site-visits-daf';
import { getSaoPauloDateString } from './register-site-visit';

export interface GetSiteVisitStatsRequest {
  days?: number;
  period?: SiteVisitPeriod;
  date?: string;
  now?: Date;
}

export interface GetSiteVisitStatsResponse {
  stats: SiteVisitStats;
}

function subtractDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - days));
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export class GetSiteVisitStatsUseCase {
  constructor(private siteVisitsDaf: SiteVisitsDAF) {}

  async execute(
    request: GetSiteVisitStatsRequest = {},
  ): Promise<GetSiteVisitStatsResponse> {
    const today = getSaoPauloDateString(request.now ?? new Date());
    const last7DaysStart = subtractDays(today, 6);
    const monthStart = `${today.slice(0, 7)}-01`;

    let periodDays: number;
    let periodStart: string;
    let periodEnd: string;

    if (request.date && /^\d{4}-\d{2}-\d{2}$/.test(request.date)) {
      periodDays = 1;
      periodStart = request.date;
      periodEnd = request.date;
    } else {
      switch (request.period) {
        case 'today': {
          periodDays = 1;
          periodStart = today;
          periodEnd = today;
          break;
        }
        case 'yesterday': {
          const yesterday = subtractDays(today, 1);
          periodDays = 1;
          periodStart = yesterday;
          periodEnd = yesterday;
          break;
        }
        case '7d': {
          periodDays = 7;
          periodStart = subtractDays(today, 6);
          periodEnd = today;
          break;
        }
        case '14d': {
          periodDays = 14;
          periodStart = subtractDays(today, 13);
          periodEnd = today;
          break;
        }
        case '30d': {
          periodDays = 30;
          periodStart = subtractDays(today, 29);
          periodEnd = today;
          break;
        }
        default: {
          const rawDays = request.days ?? 30;
          periodDays = Math.min(90, Math.max(1, Math.floor(rawDays)));
          periodStart = subtractDays(today, periodDays - 1);
          periodEnd = today;
          break;
        }
      }
    }

    const previousPeriodEnd = subtractDays(periodStart, 1);
    const previousPeriodStart = subtractDays(previousPeriodEnd, periodDays - 1);

    const stats = await this.siteVisitsDaf.getStats({
      today,
      last7DaysStart,
      monthStart,
      periodStart,
      periodEnd,
      periodDays,
      previousPeriodStart,
      previousPeriodEnd,
    });

    return { stats };
  }
}
