import { NextResponse } from "next/server";
import { getAppContext } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// Datenexport nach Art. 20 DSGVO: alle Daten des Kontos als JSON-Datei.
export async function GET() {
  const ctx = await getAppContext();
  if (ctx.mode !== "user") {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const supabase = await createClient();
  const [profile, consents, generations, usage] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", ctx.userId).maybeSingle(),
    supabase.from("consent_events").select("kind, version, created_at").order("created_at"),
    supabase
      .from("generations")
      .select("id, kind, title, input, output, is_template, created_at, expires_at")
      .order("created_at", { ascending: false }),
    supabase.from("ai_usage").select("kind, created_at").order("created_at", { ascending: false }),
  ]);

  const payload = {
    format: "motorika-export",
    version: 1,
    exported_at: new Date().toISOString(),
    account: { id: ctx.userId, email: ctx.email },
    profile: profile.data ?? null,
    consent_events: consents.data ?? [],
    generations: generations.data ?? [],
    ai_usage_last_30_days: usage.data ?? [],
  };

  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="motorika-export-${date}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
