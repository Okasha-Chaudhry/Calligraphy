import { emailLayout, emailButton } from "./layout.js";

export function verifyEmailTemplate(opts: { firstName: string; verifyUrl: string }): { subject: string; html: string } {
  const html = emailLayout({
    previewText: "Confirm your email to complete your Atelier Noir account.",
    bodyHtml: `
      <p style="margin:0 0 16px;">Hello ${opts.firstName},</p>
      <p style="margin:0 0 24px;">Welcome to Atelier Noir. Please confirm your email address to finish setting up your account.</p>
      <p style="margin:0 0 32px;text-align:center;">${emailButton("Verify email", opts.verifyUrl)}</p>
      <p style="margin:0;color:#6f6759;font-size:13px;">This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.</p>
    `,
  });
  return { subject: "Confirm your email — Atelier Noir", html };
}
