/** Official default email templates — Matthews & Associates */

export const FIRM_NAME = "Matthews & Associates"
export const FIRM_ADDRESS = "2905 Sackett St, Houston, TX 77098"
export const DEPARTMENT = "Case Management Department"
export const DEFAULT_CONSENT_LINK = "https://legalexpertservices.com/new-depo-provera/"

export type EmailType = "TCPA_C1" | "TCPA_C2" | "TCPA_C3" | "FOLLOWUP_VM" | "REQUEST_DOCS"

export const EMAIL_TYPE_META: Record<
  EmailType,
  { label: string; fromAccount: "consent" | "claims"; defaultLink: string }
> = {
  TCPA_C1: { label: "TCPA C-1 Consent", fromAccount: "consent", defaultLink: DEFAULT_CONSENT_LINK },
  TCPA_C2: { label: "TCPA C-2 Consent", fromAccount: "consent", defaultLink: DEFAULT_CONSENT_LINK },
  TCPA_C3: { label: "TCPA C-3 Consent", fromAccount: "consent", defaultLink: DEFAULT_CONSENT_LINK },
  FOLLOWUP_VM: { label: "Follow-up / VM", fromAccount: "claims", defaultLink: "" },
  REQUEST_DOCS: { label: "Request Documents", fromAccount: "claims", defaultLink: "" },
}

export const DEFAULT_TEMPLATES: Record<EmailType, { subject: string; body: string }> = {
  TCPA_C1: {
    subject: "Consent form – please open while we're on the phone",
    body: `Hi {{firstName}},

This is {{agentName}}, your case manager in affiliation with Matthews & Associates. We are on the phone together now.

I'm emailing you this secure link so you can complete your consent form during this call:

{{consentLink}}

Your consent lets us contact you by call or text regarding your Depo-Provera case and settlements, including if your number is on a Do Not Call list or filtered by spam blockers.

Please open the link, complete the form, and confirm with me when finished. I will stay on the line to assist you.

Thank you,

{{agentName}}
{{department}}
{{agentPhone}}

Matthews & Associates
2905 Sackett St, Houston, TX 77098`,
  },
  TCPA_C2: {
    subject: "Consent form – please open while we're on the phone",
    body: `Hi {{firstName}},

This is {{agentName}}, your case manager in affiliation with Matthews & Associates. We are on the phone together now.

I'm emailing you this secure link so you can complete your consent form during this call:

{{consentLink}}

Your consent lets us contact you by call or text regarding your Depo-Provera case and settlements, including if your number is on a Do Not Call list or filtered by spam blockers.

Please open the link, complete the form, and confirm with me when finished. I will stay on the line to assist you.

Thank you,

{{agentName}}
{{department}}
{{agentPhone}}

Matthews & Associates
2905 Sackett St, Houston, TX 77098`,
  },
  TCPA_C3: {
    subject: "Consent form – please open while we're on the phone",
    body: `Hi {{firstName}},

This is {{agentName}}, your case manager in affiliation with Matthews & Associates. We are on the phone together now.

I'm emailing you this secure link so you can complete your consent form during this call:

{{consentLink}}

Your consent lets us contact you by call or text regarding your Depo-Provera case and settlements, including if your number is on a Do Not Call list or filtered by spam blockers.

Please open the link, complete the form, and confirm with me when finished. I will stay on the line to assist you.

Thank you,

{{agentName}}
{{department}}
{{agentPhone}}

Matthews & Associates
2905 Sackett St, Houston, TX 77098`,
  },
  FOLLOWUP_VM: {
    subject: "{{firstName}} – court update on your settlement this week",
    body: `Hi {{firstName}},

This is {{agentName}}, your case manager in affiliation with Matthews & Associates.

We represented your settlement in court this week and have possible outcomes regarding approvals for you — including approval of your bills through the court and the federal association for medical malpractice matters.

Please call me back as soon as possible so I can share more details about your case:

{{agentPhone}}

I'm available now and ready to speak with you.

Thank you,

{{agentName}}
{{department}}
{{agentPhone}}

Matthews & Associates
2905 Sackett St, Houston, TX 77098`,
  },
  REQUEST_DOCS: {
    subject: "{{firstName}} – documents needed for your case",
    body: `Hi {{firstName}},

This is {{agentName}}, your case manager in affiliation with Matthews & Associates.

To move your Depo-Provera case forward, we need a few documents from you at your earliest convenience.

Please reply to this email with the requested items, or call me if you have questions about what to send:

{{agentPhone}}

Thank you for your prompt attention.

{{agentName}}
{{department}}
{{agentPhone}}

Matthews & Associates
2905 Sackett St, Houston, TX 77098`,
  },
}

export function fillEmailTemplate(
  text: string,
  vars: {
    firstName?: string
    lastName?: string
    agentName?: string
    agentPhone?: string
    consentLink?: string
    department?: string
  }
): string {
  const map: Record<string, string> = {
    firstName: vars.firstName || "there",
    lastName: vars.lastName || "",
    agentName: vars.agentName || "Case Manager",
    agentPhone: vars.agentPhone || "",
    consentLink: vars.consentLink || DEFAULT_CONSENT_LINK,
    department: vars.department || DEPARTMENT,
    fullName: [vars.firstName, vars.lastName].filter(Boolean).join(" ") || "there",
  }
  return text.replace(/\{\{(\w+)\}\}/g, (_, k: string) => map[k] ?? "")
}

/** Simple professional HTML (plain structure = better deliverability) */
export function toProfessionalHtml(plainBody: string, consentLink?: string): string {
  const escaped = plainBody
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
  let htmlBody = escaped.replace(/\n/g, "<br>\n")
  if (consentLink) {
    const safe = consentLink.replace(/&/g, "&amp;")
    htmlBody = htmlBody.split(safe).join(
      `<a href="${safe}" style="color:#0f4c81;font-weight:600;">${safe}</a>`
    )
  }
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f6f8;font-family:Georgia,'Times New Roman',serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f6f8;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #e5e7eb;">
        <tr>
          <td style="background:#0f172a;padding:18px 28px;">
            <div style="color:#ffffff;font-size:17px;font-weight:700;font-family:Arial,Helvetica,sans-serif;">Matthews &amp; Associates</div>
            <div style="color:#94a3b8;font-size:12px;margin-top:4px;font-family:Arial,Helvetica,sans-serif;">2905 Sackett St, Houston, TX 77098</div>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;color:#1e293b;font-size:15px;line-height:1.65;">
            ${htmlBody}
          </td>
        </tr>
        <tr>
          <td style="padding:14px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;color:#64748b;font-size:11px;font-family:Arial,Helvetica,sans-serif;line-height:1.5;">
            This message is intended for the named recipient regarding a legal matter. If you received it in error, please delete it and notify the sender.
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}
