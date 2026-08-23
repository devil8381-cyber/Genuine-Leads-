import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { wsBroadcast } from "@/lib/ws-broadcast"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { id } = await params
    const lead = await db.lead.findUnique({
      where: { id },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        callbacks: { orderBy: { createdAt: "desc" } },
        tcpaForms: { orderBy: { createdAt: "desc" } },
        documentRequests: { orderBy: { createdAt: "desc" } },
        emailLogs: { orderBy: { sentAt: "desc" } },
      },
    })
    if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 })
    return NextResponse.json(lead)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const user = session.user as any

    const { id } = await params
    const body = await req.json()

    // Only admin can delete-related operations
    if (body._delete && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin only" }, { status: 403 })
    }

    if (body._delete) {
      const lead = await db.lead.findUnique({ where: { id } })
      await db.lead.delete({ where: { id } })
      await db.activityLog.create({
        userId: user.id,
        action: "DELETE_LEAD",
        details: `Deleted lead: ${lead?.firstName} ${lead?.lastName}`,
      })
      wsBroadcast({
        type: "LEAD_DELETED",
        from: user.id,
        payload: { leadName: `${lead?.firstName} ${lead?.lastName}`, actorName: user.name },
      })
      return NextResponse.json({ message: "Lead deleted" })
    }

    // Track status changes
    if (body.status) {
      const oldLead = await db.lead.findUnique({ where: { id } })
      if (oldLead && oldLead.status !== body.status) {
        await db.activityLog.create({
          userId: user.id,
          action: "UPDATE_STATUS",
          details: `Changed status from "${oldLead.status}" to "${body.status}" for ${oldLead.firstName} ${oldLead.lastName}`,
          leadId: id,
        })
        wsBroadcast({
          type: "LEAD_UPDATED",
          from: user.id,
          payload: {
            leadName: `${oldLead.firstName} ${oldLead.lastName}`,
            oldStatus: oldLead.status,
            newStatus: body.status,
            actorName: user.name,
          },
        })
      }
    }

    // Handle callback creation
    if (body.status === "Callback" && body.callbackData) {
      const cb = body.callbackData
      await db.callback.create({
        data: {
          leadId: id,
          userId: user.id,
          callbackDate: cb.callbackDate,
          callbackTime: cb.callbackTime,
          ampm: cb.ampm,
          timezone: cb.timezone,
        },
      })
      delete body.callbackData

      const leadData = await db.lead.findUnique({ where: { id } })
      wsBroadcast({
        type: "CALLBACK_SCHEDULED",
        from: user.id,
        payload: {
          leadName: `${leadData?.firstName} ${leadData?.lastName}`,
          actorName: user.name,
          callbackDate: cb.callbackDate,
          callbackTime: cb.callbackTime,
        },
      })
    }

    const { _delete, callbackData, ...updateData } = body as any
    const lead = await db.lead.update({ where: { id }, data: updateData })

    // If VM status, log it
    if (body.status === "VM") {
      await db.activityLog.create({
        userId: user.id,
        action: "MARKED_VM",
        details: `Marked as Voicemail for ${lead.firstName} ${lead.lastName} (${lead.phone})`,
        leadId: id,
      })
    }

    return NextResponse.json(lead)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}