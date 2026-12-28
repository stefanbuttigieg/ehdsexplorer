// Emails sent when an implementing act's feedback period closes automatically.
// One email per address, listing every act that closed and that the address follows.

export type ClosedAct = { id: string; title: string; feedback_deadline: string | null };
export type Subscriber = { email: string; unsubscribe_token: string; implementing_act_id: string | null; subscribe_all: boolean; verified: boolean };
export type Alert = { from: string; to: string[]; subject: string; html: string };

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export function buildFeedbackClosedAlerts(acts: ClosedAct[], subscribers: Subscriber[], baseUrl: string): Alert[] {
  const perEmail = new Map<string, { token: string; acts: ClosedAct[] }>();
  for (const s of subscribers) {
    if (!s.verified || !s.email) continue;
    const key = s.email.trim().toLowerCase();
    const entry = perEmail.get(key) ?? { token: s.unsubscribe_token, acts: [] };
    for (const act of acts) {
      if ((s.subscribe_all || s.implementing_act_id === act.id) && !entry.acts.includes(act)) entry.acts.push(act);
    }
    perEmail.set(key, entry);
  }
  const alerts: Alert[] = [];
  for (const [email, { token, acts: mine }] of perEmail) {
    if (!mine.length) continue;
    const manageUrl = `${baseUrl}/manage-subscription?token=${encodeURIComponent(token)}`;
    const unsubscribeUrl = `${baseUrl}/unsubscribe?token=${encodeURIComponent(token)}`;
    const items = mine.map((a) => `
      <div style="background: white; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 16px 0;">
        <h2 style="color: #1e40af; margin: 0 0 8px 0; font-size: 18px;">${esc(a.title)}</h2>
        <p style="margin: 0 0 14px 0;">
          <span style="background: #e2e8f0; color: #334155; padding: 4px 12px; border-radius: 20px; font-size: 14px;">Feedback closed</span>
          ${a.feedback_deadline ? `<span style="color: #64748b; font-size: 14px; margin-left: 8px;">Feedback period: ${esc(a.feedback_deadline)}</span>` : ""}
        </p>
        <a href="${baseUrl}/implementing-acts/${encodeURIComponent(a.id)}" style="display: inline-block; background: #1e40af; color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-weight: 500;">View the act and the feedback received</a>
      </div>`).join("");
    alerts.push({
      from: "EHDS Explorer <notifications@ehdsexplorer.eu>",
      to: [email],
      subject: mine.length === 1
        ? `Feedback period closed: ${mine[0]!.title.replace(/[\r\n]+/g, " ")}`
        : `${mine.length} EHDS implementing act feedback periods have closed`,
      html: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 30px; border-radius: 12px 12px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 24px;">EHDS Explorer</h1>
    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Feedback period closed</p>
  </div>
  <div style="background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none;">
    <p style="margin-top: 0;">The public feedback period has ended for ${mine.length === 1 ? "an implementing act" : "these implementing acts"} you follow. New feedback can no longer be submitted.</p>
    ${items}
  </div>
  <div style="padding: 20px; text-align: center; color: #64748b; font-size: 12px;">
    <p>You received this email because you subscribed to implementing act alerts on EHDS Explorer.</p>
    <p><a href="${manageUrl}" style="color: #1e40af;">Manage subscriptions</a> &nbsp;•&nbsp; <a href="${unsubscribeUrl}" style="color: #64748b;">Unsubscribe</a></p>
  </div>
</body>
</html>`,
    });
  }
  return alerts;
}

/** Sends the alerts through Resend's batch endpoint (100 per request). Never throws. */
export async function sendFeedbackClosedAlerts(apiKey: string | undefined, acts: ClosedAct[], subscribers: Subscriber[], baseUrl: string) {
  const alerts = buildFeedbackClosedAlerts(acts, subscribers, baseUrl);
  if (!alerts.length) return { recipients: 0, sent: 0 };
  if (!apiKey) return { recipients: alerts.length, sent: 0, error: "Email is not configured" };
  let sent = 0;
  let error: string | undefined;
  for (let i = 0; i < alerts.length; i += 100) {
    const batch = alerts.slice(i, i + 100);
    try {
      const res = await fetch("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify(batch),
      });
      if (res.ok) sent += batch.length;
      else error = `Email provider ${res.status}: ${(await res.text()).slice(0, 200)}`;
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  }
  if (error) console.error("Feedback-closed alerts:", error);
  return { recipients: alerts.length, sent, ...(error ? { error } : {}) };
}
