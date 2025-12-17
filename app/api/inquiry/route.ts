import { NextResponse } from "next/server";

const SHEETS_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbytPYX8Gk33FyCz7m2-9FDbGMrG8wHH93Bn5oJNOQ8zBXpuNovdfKn6gI_uTWjoH5_eiA/exec";

export async function POST(req: Request) {
  try {
    const body = await req.text();

    const res = await fetch(SHEETS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
      redirect: "follow",
    });

    const text = await res.text();

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: text },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: String(err?.message || err) },
      { status: 500 }
    );
  }
}
