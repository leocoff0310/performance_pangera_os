import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { password, action } = await req.json();

  if (action === "logout") {
    const res = NextResponse.json({ ok: true });
    res.cookies.set("pangera_auth", "", { maxAge: 0, path: "/" });
    return res;
  }

  const expected = process.env.APP_PASSWORD;
  if (!expected) {
    return NextResponse.json({ error: "Auth not configured" }, { status: 500 });
  }

  if (password !== expected) {
    return NextResponse.json({ error: "Password incorrecta" }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set("pangera_auth", expected, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30, // 30 dias
    path: "/",
  });
  return res;
}
