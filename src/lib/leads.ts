import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { ContactLead } from "@/types/project";
import { getSupabaseServerClient } from "./supabase";

const LEADS_FILE = path.join(process.cwd(), "content", "leads.json");

export async function getAllLeads(): Promise<ContactLead[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) {
      return data.map((row) => ({
        id: String(row.id),
        name: String(row.name ?? ""),
        businessName: String(row.business_name ?? ""),
        serviceNeeded: String(row.service_needed ?? ""),
        message: row.message ? String(row.message) : "",
        createdAt: String(row.created_at ?? ""),
      }));
    }
  }

  try {
    const raw = await fs.readFile(LEADS_FILE, "utf8");
    const parsed = JSON.parse(raw) as ContactLead[];
    return parsed.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch {
    return [];
  }
}

export async function createLead(input: {
  name: string;
  businessName: string;
  serviceNeeded: string;
  message?: string;
}): Promise<ContactLead> {
  const lead: ContactLead = {
    id: `lead-${crypto.randomUUID().slice(0, 8)}`,
    name: input.name.trim(),
    businessName: input.businessName.trim(),
    serviceNeeded: input.serviceNeeded.trim(),
    message: input.message?.trim() || "",
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from("leads").insert({
      id: lead.id,
      name: lead.name,
      business_name: lead.businessName,
      service_needed: lead.serviceNeeded,
      message: lead.message || null,
      created_at: lead.createdAt,
    });
    if (!error) return lead;
  }

  try {
    const existing = await getAllLeads();
    await fs.mkdir(path.dirname(LEADS_FILE), { recursive: true });
    await fs.writeFile(
      LEADS_FILE,
      JSON.stringify([lead, ...existing], null, 2),
      "utf8"
    );
  } catch {
    // Graceful no-op in read-only serverless environments without Supabase
  }

  return lead;
}
