import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../config/env.js";
import { logger } from "./logger.js";

let transporter: Transporter | null | undefined;

function getTransporter(): Transporter | null {
  if (transporter !== undefined) return transporter;

  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    transporter = null;
    return transporter;
  }

  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT ?? 587,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  return transporter;
}

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

/**
 * Without SMTP_* configured (Phase 0/1 default, per "scaffold now, keys later"), this
 * logs the email instead of sending it — auth flows that depend on email (verify,
 * reset) still complete and are testable locally, they just print the link instead of
 * delivering it. Wire real SMTP credentials to actually send.
 */
export async function sendEmail(input: SendEmailInput): Promise<void> {
  const client = getTransporter();

  if (!client) {
    logger.warn({ to: input.to, subject: input.subject }, "SMTP not configured — logging email instead of sending");
    logger.info({ html: input.html }, "Email body (dev mode)");
    return;
  }

  await client.sendMail({
    from: env.EMAIL_FROM ?? "Atelier Noir <no-reply@ateliernoir.example>",
    to: input.to,
    subject: input.subject,
    html: input.html,
  });
}
