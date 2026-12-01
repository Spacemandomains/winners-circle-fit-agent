import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function dbUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || "";
}

export async function POST(req: NextRequest) {
  const url = dbUrl();
  if (!url) return NextResponse.json({ ok: false, error: "Database not configured" }, { status: 503 });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 }); }

  const name = String(body.name ?? "").trim();
  const contact = String(body.contact ?? "").trim();
  if (!name || !contact) return NextResponse.json({ ok: false, error: "Name and contact are required" }, { status: 400 });

  const sql = neon(url);
  await sql`
    CREATE TABLE IF NOT EXISTS leads (
      id BIGSERIAL PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      name TEXT NOT NULL,
      contact TEXT NOT NULL,
      usual_size TEXT,
      occasion TEXT,
      fit_problems TEXT,
      recommended TEXT,
      notes TEXT,
      source TEXT DEFAULT 'fit-agent'
    )`;

  const rows = await sql`
    INSERT INTO leads (name, contact, usual_size, occasion, fit_problems, recommended, notes)
    VALUES (${name}, ${contact}, ${String(body.size ?? "")}, ${String(body.occasion ?? "")},
            ${Array.isArray(body.problems) ? body.problems.join(", ") : String(body.problems ?? "")},
            ${String(body.recommended ?? "")}, ${String(body.notes ?? "")})
    RETURNING id, created_at`;

  return NextResponse.json({ ok: true, id: rows[0].id, created_at: rows[0].created_at });
}
