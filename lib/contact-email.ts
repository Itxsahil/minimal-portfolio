/**
 * The email I get when someone uses the "Say hi" form. It borrows the look
 * of the pills on the site: a near-black card, small uppercase labels, and
 * a white pill to reply with.
 *
 * Email clients ignore most CSS, so everything is inline and laid out with
 * tables. Fonts fall back to the system when IBM Plex is not installed.
 */

const SANS = "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const sentAtFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'medium',
  timeStyle: 'short'
});

/** Whatever a visitor typed must never be read as HTML. */
function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderContactEmail({
  email,
  message,
  sentAt = new Date()
}: {
  email: string;
  message: string;
  sentAt?: Date;
}) {
  const body = message.trim();
  const when = `${sentAtFormat.format(sentAt)} IST`;
  const safeEmail = escapeHtml(email);
  const safeBody = escapeHtml(body).replace(/\r?\n/g, '<br>');
  // Keep the @ literal: some mail apps do not decode %40 in a mailto link.
  const mailto = `mailto:${encodeURIComponent(email).replace(/%40/g, '@')}?subject=${encodeURIComponent('Re: Say hi')}`;
  // Shown next to the subject in most inboxes.
  const preview = escapeHtml(body.replace(/\s+/g, ' ').slice(0, 120));

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>New message</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${preview}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f5;">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">
          <tr>
            <td style="padding:0 6px 14px;font-family:${MONO};font-size:12px;letter-spacing:0.04em;color:#a1a1aa;">
              sahilkhan.site
            </td>
          </tr>
          <tr>
            <td style="background-color:#0a0a0a;border-radius:28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding:24px 28px 10px;font-family:${SANS};font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#71717a;">
                    New message
                  </td>
                </tr>
                <tr>
                  <td style="padding:0 28px 28px;font-family:${SANS};font-size:16px;line-height:1.7;color:#f4f4f5;word-break:break-word;">
                    ${safeBody}
                  </td>
                </tr>
                <tr>
                  <td style="border-top:1px solid #262626;padding:14px 16px 14px 28px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="font-family:${SANS};font-size:14px;color:#e4e4e7;word-break:break-all;">
                          <span style="display:inline-block;width:6px;height:6px;border-radius:3px;background-color:#fafafa;vertical-align:middle;margin-right:10px;"></span><a href="${mailto}" style="color:#e4e4e7;text-decoration:none;vertical-align:middle;">${safeEmail}</a>
                        </td>
                        <td align="right" style="padding-left:12px;white-space:nowrap;">
                          <a href="${mailto}" style="display:inline-block;background-color:#fafafa;color:#0a0a0a;font-family:${SANS};font-size:13px;font-weight:600;text-decoration:none;padding:9px 18px;border-radius:999px;">Reply</a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 6px 0;font-family:${MONO};font-size:12px;color:#a1a1aa;">
              ${escapeHtml(when)} &middot; Say hi form
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `New message on sahilkhan.site

${body}

From: ${email}
${when}`;

  return { subject: `New message from ${email}`, html, text };
}
