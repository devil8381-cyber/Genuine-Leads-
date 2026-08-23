import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { wsBroadcast } from "@/lib/ws-broadcast"

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const user = session.user as any
    if (user.role !== "ADMIN") return NextResponse.json({ error: "Admin only" }, { status: 403 })

    const formData = await req.formData()
    const file = formData.get("file") as File
    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 })

    const text = await file.text()
    const lines = text.split("\n").filter((l) => l.trim())

    if (lines.length < 2) {
      return NextResponse.json({ error: "File must have a header row and at least one data row" }, { status: 400 })
    }

    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ""))
    
    const fieldMap: Record<string, string> = {
      firstname: "firstName", first_name: "firstName", name: "firstName",
      lastname: "lastName", last_name: "lastName",
      phone: "phone", phonenumber: "phone", phone_number: "phone", mobile: "phone",
      email: "email", emailaddress: "email", email_address: "email",
      address: "address",
      city: "city",
      state: "state",
      zipcode: "zipCode", zip: "zipCode", zip_code: "zipCode",
      casetype: "caseType", case_type: "caseType", type: "caseType",
      claimnumber: "claimNumber", claim_number: "claimNumber", claim: "claimNumber",
      dateofincident: "dateOfIncident", date_of_incident: "dateOfIncident", incidentdate: "dateOfIncident",
      claimamount: "claimAmount", claim_amount: "claimAmount", amount: "claimAmount",
      dob: "dateOfBirth", dateofbirth: "dateOfBirth", date_of_birth: "dateOfBirth",
      ssn: "ssnLast4", ssnlast4: "ssnLast4",
      attorney: "attorneyName", attorneyname: "attorneyName", attorney_name: "attorneyName",
      insurance: "insuranceCarrier", insurancecarrier: "insuranceCarrier", insurance_carrier: "insuranceCarrier",
      policy: "policyNumber", policynumber: "policyNumber", policy_number: "policyNumber",
      description: "incidentDescription",
      notes: "notes",
      assignee: "assignedToId", assignedto: "assignedToId",
    }

    let created = 0
    let errors = 0

    for (let i = 1; i < lines.length; i++) {
      try {
        const values = parseCSVLine(lines[i])
        const row: any = {}

        headers.forEach((header, idx) => {
          const mappedField = fieldMap[header]
          if (mappedField && values[idx] !== undefined) {
            row[mappedField] = values[idx].trim()
          }
        })

        if (!row.firstName || !row.lastName || !row.phone) {
          errors++
          continue
        }

        // If assignedToId is an email, resolve to user ID
        if (row.assignedToId && row.assignedToId.includes("@")) {
 const foundUser = await db.user.findUnique({ where: { email: row.assignedToId } })
          if (foundUser) row.assignedToId = foundUser.id
          else row.assignedToId = null
        } else if (!row.assignedToId) {
          row.assignedToId = null
        }

        await db.lead.create({ data: row })
        created++
      } catch {
        errors++
      }
    }

    await db.activityLog.create({
      userId: user.id,
      action: "BULK_UPLOAD",
      details: `Uploaded ${created} leads (${errors} errors) from ${file.name}`,
    })

    wsBroadcast({
      type: "LEAD_CREATED",
      from: user.id,
      payload: { leadName: `${created} new leads`, actorName: user.name },
    })

    return NextResponse.json({ created, errors, total: lines.length - 1 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      result.push(current)
      current = ""
    } else {
      current += char
    }
  }
  result.push(current)
  return result
}