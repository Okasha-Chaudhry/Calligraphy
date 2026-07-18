/**
 * Minimal inline-styled email shell — email clients don't support external CSS or
 * most modern layout, so this stays deliberately simple: a centered card, the palette
 * from docs/DESIGN_SYSTEM.md reduced to email-safe hex values, and a system serif
 * stack (webfonts are unreliable in email).
 */
export function emailLayout(opts: { previewText: string; bodyHtml: string }): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Atelier Noir</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f7f3ec;font-family:Georgia,'Times New Roman',serif;">
    <div style="display:none;max-height:0;overflow:hidden;">${opts.previewText}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f7f3ec;padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:8px;overflow:hidden;">
            <tr>
              <td style="background-color:#1c1a16;padding:32px 40px;text-align:center;">
                <span style="color:#efe3c4;font-size:22px;letter-spacing:0.08em;text-transform:uppercase;">Atelier&nbsp;Noir</span>
              </td>
            </tr>
            <tr>
              <td style="padding:40px;color:#1c1a16;font-size:15px;line-height:1.6;">
                ${opts.bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:24px 40px;background-color:#f7f3ec;text-align:center;color:#6f6759;font-size:12px;">
                Atelier Noir — handmade calligraphy art
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function emailButton(label: string, href: string): string {
  return `<a href="${href}" style="display:inline-block;background-color:#b08d3f;color:#fbf9f5;text-decoration:none;padding:14px 32px;border-radius:4px;font-family:Georgia,serif;font-size:14px;letter-spacing:0.05em;text-transform:uppercase;">${label}</a>`;
}
