import { D1AppointmentsDAF } from '@/services/database/d1/d1-appointments-daf';
import { D1PastoralAgentsDAF } from '@/services/database/d1/d1-pastoral-agents-daf';
import { D1PushSubscriptionsDAF } from '@/services/database/d1/d1-push-subscriptions-daf';
import { SendScheduledAppointmentDigestsUseCase } from '@/use-cases/appointments/send-scheduled-appointment-digests';
import { SendPushNotificationUseCase } from '@/use-cases/push-subscriptions/send-push-notification';
import { log } from '@/services/log';

/**
 * Single consolidated cron trigger: "0 11,12,17,20 * * 2-6" (UTC)
 * Keeps account cron usage within Cloudflare Workers Free limit (5/account).
 *
 * Schedule mapping (UTC -> America/Sao_Paulo UTC-3):
 * - Tue-Fri (2-5) 12:00 UTC -> 09:00 BRT (Secretariat morning opening)
 * - Tue-Fri (2-5) 17:00 UTC -> 14:00 BRT (Secretariat afternoon opening)
 * - Sat     (6)   11:00 UTC -> 08:00 BRT (Secretariat Saturday opening)
 * - Tue-Fri (2-5) 20:00 UTC -> 17:00 BRT (Pastoral agent / Padre daily confirmed digest)
 */
export function resolveScheduledDigestAction(
  now: Date,
): 'secretariat' | 'agent' | null {
  const utcDay = now.getUTCDay(); // 0=Sun .. 6=Sat
  const utcHour = now.getUTCHours();

  if (utcDay >= 2 && utcDay <= 5) {
    if (utcHour === 12 || utcHour === 17) return 'secretariat';
    if (utcHour === 20) return 'agent';
    return null;
  }

  if (utcDay === 6 && utcHour === 11) {
    return 'secretariat';
  }

  return null;
}

export async function handleScheduledNotifications(
  controller: ScheduledController,
  env: Bindings,
): Promise<void> {
  const now = new Date(controller.scheduledTime || Date.now());
  const action = resolveScheduledDigestAction(now);

  if (!action) {
    return;
  }

  const appointmentsDaf = new D1AppointmentsDAF(env.DB);
  const agentsDaf = new D1PastoralAgentsDAF(env.DB);
  const pushSubscriptionsDaf = new D1PushSubscriptionsDAF(env.DB);

  const sendPushUseCase = new SendPushNotificationUseCase(
    pushSubscriptionsDaf,
    env.SITE_BASE_URL || 'http://localhost:3000',
    env.PANEL_BASE_URL || 'http://localhost:3001',
    env.VAPID_SUBJECT || 'mailto:contato@paroquiasaojosecaragua.org.br',
    env.VAPID_PUBLIC_KEY,
    env.VAPID_PRIVATE_KEY,
  );

  const digestUseCase = new SendScheduledAppointmentDigestsUseCase(
    appointmentsDaf,
    agentsDaf,
    sendPushUseCase,
  );

  try {
    if (action === 'agent') {
      await digestUseCase.runAgentDailyDigest(now);
      return;
    }

    await digestUseCase.runSecretariatDigest(now);
  } catch (error) {
    await log({
      env,
      data: {
        feature: 'push_notification',
        action: 'scheduled_appointment_digest',
        cron: controller.cron,
        scheduledTime: now.toISOString(),
      },
      error,
    });
  }
}
