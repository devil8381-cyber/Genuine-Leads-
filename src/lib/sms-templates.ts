/** SMS template merge helpers */

export type LeadMerge = {
  firstName?: string
  lastName?: string
  phone?: string
  email?: string
  claimNumber?: string
  caseType?: string
}

export const DEFAULT_SMS_BODY = `Hi {{firstName}}, this is {{agentName}}, your case manager from Matthews & Associates. I'm calling with an update on your Depo-Provera case, which was approved by the federal court last week. The final step is the sanctioning of your bill for treatment and compensation related to the meningioma. Please call me back for more information at {{agentPhone}}. I look forward to speaking with you.`

export function fillTemplate(
  template: string,
  lead: LeadMerge,
  agentName = "our team",
  agentPhone = ""
): string {
  const map: Record<string, string> = {
    firstName: lead.firstName || "there",
    lastName: lead.lastName || "",
    fullName: [lead.firstName, lead.lastName].filter(Boolean).join(" ") || "there",
    phone: lead.phone || "",
    email: lead.email || "",
    claimNumber: lead.claimNumber || "",
    caseType: lead.caseType || "Depo-Provera",
    agentName: agentName || "our team",
    agentPhone: agentPhone || "",
    "Leads Name": lead.firstName || "there",
    "Agents Name": agentName || "our team",
  }
  return template.replace(/\{\{([^}]+)\}\}/g, (_, key: string) => {
    const k = key.trim()
    return map[k] ?? ""
  })
}
