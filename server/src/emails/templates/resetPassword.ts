import { emailLayout, emailButton } from "./layout.js";

export function resetPasswordTemplate(opts: { firstName: string; resetUrl: string }): { subject: string; html: string } {
  const html = emailLayout({
    previewText: "Reset your Atelier Noir password.",
    bodyHtml: `
      <p style="margin:0 0 16px;">Hello ${opts.firstName},</p>
      <p style="margin:0 0 24px;">We received a request to reset your password. Click below to choose a new one.</p>
      <p style="margin:0 0 32px;text-align:center;">${emailButton("Reset password", opts.resetUrl)}</p>
      <p style="margin:0;color:#6f6759;font-size:13px;">This link expires in 15 minutes. If you didn't request this, you can safely ignore this email — your password won't change.</p>
    `,
  });
  return { subject: "Reset your password — Atelier Noir", html };
}
