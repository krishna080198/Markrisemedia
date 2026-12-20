import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createLead, getAllLeads } from "@/lib/leads";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const leads = await getAllLeads();
  return NextResponse.json({ leads });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string;
      businessName?: string;
      serviceNeeded?: string;
      message?: string;
    };

    const name = String(body.name ?? "").trim();
    const businessName = String(body.businessName ?? "").trim();
    const serviceNeeded = String(body.serviceNeeded ?? "").trim();

    if (!name || !businessName || !serviceNeeded) {
      return NextResponse.json(
        { error: "Name, business name, and service needed are required." },
        { status: 400 }
      );
    }

    const lead = await createLead({
      name,
      businessName,
      serviceNeeded,
      message: body.message,
    });

    return NextResponse.json({ ok: true, lead }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not save enquiry." },
      { status: 500 }
    );
  }
}
