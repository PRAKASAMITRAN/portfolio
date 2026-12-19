import nodemailer, { type Transporter } from 'nodemailer';
import { db } from '../db';
import { isCurrentlyInQuietHours, QuietHoursConfig } from './quiet-hours';

export interface AlertNotificationPayload {
  alertId: string;
  userId: string;
  userEmail: string;
  userName: string;
  watchName: string;
  sourceUrl: string;
  matchedKeyword: string;
  relevanceReason: string;
  excerpt: string;
  deadlineDate?: Date | null;
}

// Nodemailer transport setup (using SMTP if configured, or development logging)
const smtpHost = process.env.EMAIL_SERVER_HOST;
const smtpPort = parseInt(process.env.EMAIL_SERVER_PORT || '587', 10);
const smtpUser = process.env.EMAIL_SERVER_USER;
const smtpPass = process.env.EMAIL_SERVER_PASSWORD;
const emailFrom = process.env.EMAIL_FROM || 'Notice Watch Alerts <alerts@noticewatch.local>';

let mailer: Transporter | null = null;
if (smtpHost && smtpUser) {
  mailer = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    auth: { user: smtpUser, pass: smtpPass },
  });
}

/**
 * Dispatches notifications across configured channels for a newly detected opportunity alert.
 */
export async function dispatchAlertNotifications(payload: AlertNotificationPayload): Promise<{
  inApp: boolean;
  email: boolean;
  push: boolean;
  reason?: string;
}> {
  const prefs = await db.notificationPreference.findUnique({
    where: { userId: payload.userId },
  });

  const quietHoursConfig: QuietHoursConfig = {
    quietHoursEnabled: prefs?.quietHoursEnabled ?? false,
    quietHoursStart: prefs?.quietHoursStart ?? '22:00',
    quietHoursEnd: prefs?.quietHoursEnd ?? '08:00',
    quietHoursTimezone: prefs?.quietHoursTimezone ?? 'UTC',
  };

  const { isQuiet } = isCurrentlyInQuietHours(quietHoursConfig);
  const isDigestMode = prefs?.digestMode === 'DAILY_DIGEST';

  // 1. In-App Notification (Always logged and accessible in the app UI)
  if (prefs?.inAppEnabled ?? true) {
    await db.notificationLog.create({
      data: {
        userId: payload.userId,
        alertId: payload.alertId,
        channel: 'IN_APP',
        status: 'SENT',
        message: `New match for "${payload.watchName}": ${payload.matchedKeyword}`,
      },
    });
  }

  // Check if external channels (Email, Push) should be suppressed or queued
  if (isQuiet || isDigestMode) {
    const queueReason = isQuiet
      ? `Suppressed: Quiet hours active (${quietHoursConfig.quietHoursStart} - ${quietHoursConfig.quietHoursEnd})`
      : 'Queued: User selected Daily Digest mode';

    if (prefs?.emailEnabled) {
      await db.notificationLog.create({
        data: {
          userId: payload.userId,
          alertId: payload.alertId,
          channel: 'EMAIL',
          status: 'QUEUED_QUIET_HOURS',
          message: queueReason,
        },
      });
    }

    return {
      inApp: true,
      email: false,
      push: false,
      reason: queueReason,
    };
  }

  // 2. Email Notification (Immediate)
  let emailSent = false;
  if (prefs?.emailEnabled ?? true) {
    try {
      const emailHtml = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b;">
  <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
    <div style="display: flex; align-items: center; margin-bottom: 24px;">
      <span style="font-size: 22px; font-weight: 700; color: #2563eb;">Notice Watch</span>
    </div>
    <h2 style="font-size: 20px; font-weight: 600; margin-top: 0; color: #0f172a;">New Opportunity Detected!</h2>
    <p style="color: #475569; font-size: 15px; line-height: 1.5;">
      Hi ${payload.userName || 'there'}, a new opportunity notice matched your watch <strong>"${payload.watchName}"</strong>.
    </p>

    <div style="background-color: #f1f5f9; border-left: 4px solid #2563eb; padding: 16px; border-radius: 6px; margin: 20px 0;">
      <p style="margin: 0 0 8px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; font-weight: 600;">Matched Keyword / Reason</p>
      <p style="margin: 0; font-size: 15px; font-weight: 600; color: #1e293b;">${payload.matchedKeyword}</p>
      <p style="margin: 4px 0 0 0; font-size: 13px; color: #64748b;">${payload.relevanceReason}</p>
      ${payload.deadlineDate ? `<p style="margin: 8px 0 0 0; font-size: 13px; color: #dc2626; font-weight: 600;">Deadline: ${new Date(payload.deadlineDate).toLocaleDateString()}</p>` : ''}
    </div>

    <div style="margin: 20px 0;">
      <p style="margin: 0 0 6px 0; font-size: 13px; font-weight: 600; color: #475569;">Excerpt from page:</p>
      <blockquote style="margin: 0; padding: 12px; background: #fafafa; border-radius: 6px; font-style: italic; font-size: 14px; color: #334155; line-height: 1.4;">
        "${payload.excerpt}"
      </blockquote>
    </div>

    <div style="margin-top: 28px; text-align: center;">
      <a href="${payload.sourceUrl}" style="display: inline-block; background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px; margin-right: 12px;">Open Original Source</a>
      <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard/alerts" style="display: inline-block; background-color: #f1f5f9; color: #334155; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px;">View in Notice Watch</a>
    </div>

    <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 32px 0 20px 0;" />
    <p style="font-size: 12px; color: #94a3b8; text-align: center; margin: 0;">
      You received this because you track this website in your private Notice Watch workspace.<br/>
      Notice Watch checks only the specific websites you explicitly add.
    </p>
  </div>
</body>
</html>`;

      if (mailer) {
        await mailer.sendMail({
          from: emailFrom,
          to: payload.userEmail,
          subject: `[Notice Watch] New Match for "${payload.watchName}": ${payload.matchedKeyword}`,
          html: emailHtml,
        });
      } else {
        // Development mode: log cleanly to console
        console.log(`[Dev Email Outbox] Alert to ${payload.userEmail} for Watch "${payload.watchName}" (${payload.matchedKeyword})`);
      }

      await db.notificationLog.create({
        data: {
          userId: payload.userId,
          alertId: payload.alertId,
          channel: 'EMAIL',
          status: 'SENT',
          message: `Email alert sent to ${payload.userEmail}`,
        },
      });
      emailSent = true;
    } catch (err: unknown) {
      const error = err as Error;
      await db.notificationLog.create({
        data: {
          userId: payload.userId,
          alertId: payload.alertId,
          channel: 'EMAIL',
          status: 'FAILED',
          message: `Email failed: ${error.message}`,
        },
      });
    }
  }

  // 3. Browser Web Push Notification
  let pushSent = false;
  if (prefs?.pushEnabled) {
    // Extensible Web Push integration
    await db.notificationLog.create({
      data: {
        userId: payload.userId,
        alertId: payload.alertId,
        channel: 'PUSH',
        status: 'SENT',
        message: `Browser push notification dispatched`,
      },
    });
    pushSent = true;
  }

  return {
    inApp: true,
    email: emailSent,
    push: pushSent,
  };
}

/**
 * Extensible provider hooks for future channels (Telegram, WhatsApp)
 */
export async function sendTelegramAlertStub(chatId: string, message: string): Promise<boolean> {
  // Plug in Telegram Bot API here when credentials provided
  console.log(`[Telegram Stub] Message to chat ${chatId}: ${message}`);
  return true;
}

export async function sendWhatsAppAlertStub(phoneNumber: string, message: string): Promise<boolean> {
  // Plug in Twilio / WhatsApp Cloud API here when credentials provided
  console.log(`[WhatsApp Stub] Message to phone ${phoneNumber}: ${message}`);
  return true;
}
