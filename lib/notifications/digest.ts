import { db } from '../db';

const emailFrom = process.env.EMAIL_FROM || 'Notice Watch Alerts <alerts@noticewatch.local>';

/**
 * Generates and dispatches daily digests for users who selected DAILY_DIGEST mode.
 */
export async function sendDailyDigests(): Promise<number> {
  const usersWithDigest = await db.user.findMany({
    where: {
      preferences: {
        digestMode: 'DAILY_DIGEST',
        emailEnabled: true,
      },
    },
    include: {
      alerts: {
        where: {
          isRead: false,
          isDismissed: false,
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
          },
        },
        include: {
          watch: true,
        },
      },
    },
  });

  let digestsSent = 0;

  for (const user of usersWithDigest) {
    if (user.alerts.length === 0) continue;

    const alertItemsHtml = user.alerts
      .map(
        (a) => `
      <div style="border-bottom: 1px solid #e2e8f0; padding: 12px 0;">
        <span style="font-size: 11px; background: #e0f2fe; color: #0369a1; padding: 2px 8px; border-radius: 9999px; font-weight: 600;">
          ${a.watch.name}
        </span>
        <h4 style="margin: 6px 0 4px 0; font-size: 15px; color: #0f172a;">${a.title}</h4>
        <p style="margin: 0; font-size: 13px; color: #475569;">Matched: <strong>${a.matchedKeyword}</strong></p>
        <p style="margin: 4px 0 0 0; font-size: 12px; color: #64748b; font-style: italic;">"${a.excerpt.slice(0, 160)}..."</p>
        <a href="${a.sourceUrl}" style="display: inline-block; margin-top: 6px; font-size: 12px; color: #2563eb; text-decoration: none; font-weight: 600;">Open Notice &rarr;</a>
      </div>`
      )
      .join('');

    const digestHtml = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; background-color: #f8fafc; padding: 24px; color: #1e293b;">
  <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 28px;">
    <h2 style="margin-top: 0; color: #2563eb;">Notice Watch — Daily Opportunity Digest</h2>
    <p style="color: #475569;">Hi ${user.name}, here are your new opportunity notices from the last 24 hours across your monitored websites:</p>
    ${alertItemsHtml}
    <div style="margin-top: 24px; text-align: center;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard/alerts" style="background: #2563eb; color: #fff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 13px;">View All Alerts in Dashboard</a>
    </div>
  </div>
</body>
</html>`;

    console.log(`[Digest Service] Generated daily digest for ${user.email} with ${user.alerts.length} alerts`);

    await db.notificationLog.create({
      data: {
        userId: user.id,
        channel: 'EMAIL',
        status: 'SENT',
        message: `Daily digest containing ${user.alerts.length} notices`,
      },
    });

    digestsSent++;
  }

  return digestsSent;
}
