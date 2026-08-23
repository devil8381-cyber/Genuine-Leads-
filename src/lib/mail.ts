import nodemailer from "nodemailer"
import type { EmailType } from "./email-defaults"
import { EMAIL_TYPE_META } from "./email-defaults"

export type MailAccount = "consent" | "claims" | "info"

function accountCreds(account: MailAccount) {
  if (account === "consent") {
    return {
      user: process.env.SMTP_CONSENT_USER || process.env.SMTP_USER || "consent@matthewsassociate.com",
      pass: process.env.SMTP_CONSENT_PASS || process.env.SMTP_PASS || "",
    }
  }
  if (account === "claims") {
    return {
      user: process.env.SMTP_CLAIMS_USER || process.env.SMTP_USER || "claims@matthewsassociate.com",
      pass: process.env.SMTP_CLAIMS_PASS || process.env.SMTP_PASS || "",
    }
  }
  return {
    user: process.env.SMTP_INFO_USER || process.env.SMTP_USER || "info@matthewsassociate.com",
    pass: process.env.SMTP_INFO_PASS || process.env.SMTP_PASS || "",
  }
}

export function fromAddressForType(emailType: EmailType): { account: MailAccount; email: string } {
  const meta = EMAIL_TYPE_META[emailType]
  const account = meta.fromAccount
  const { user } = accountCreds(account)
  return { account, email: user }
}

export async function sendFirmMail(opts: {
  account: MailAccount
  to: string
  subject: string
  text: string
  html: string
  replyTo?: string
}) {
  const host = process.env.SMTP_HOST || "smtp.hostinger.com"
  const port = Number(process.env.SMTP_PORT || "465")
  const secure = process.env.SMTP_SECURE !== "false" && port === 465
  const { user, pass } = accountCreds(opts.account)

  if (!pass) {
    throw new Error("SMTP password not configured. Set SMTP_CONSENT_PASS / SMTP_CLAIMS_PASS (or SMTP_PASS) in environment.")
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  })

  const fromName = process.env.SMTP_FROM_NAME || "Matthews & Associates"
  const info = await transporter.sendMail({
    from: `"${fromName}" <${user}>`,
    to: opts.to,
    subject: opts.subject,
    text: opts.text,
    html: opts.html,
    replyTo: opts.replyTo || user,
  })

  return { messageId: info.messageId, from: user }
}
