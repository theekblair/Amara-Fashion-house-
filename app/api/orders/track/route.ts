import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const reference = typeof body.reference === "string" ? body.reference.trim().toUpperCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.replace(/\\D/g, "") : "";
    if (!/^EMB-[A-F0-9]{8}$/.test(reference) || !/^256[347]\\d{8}$/.test(phone)) {
      return NextResponse.json({ error: "Enter the receipt reference and the Ugandan phone number used at checkout." }, { status: 400 });
    }
    const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return NextResponse.json({ error: "Tracking is temporarily unavailable." }, { status: 503 });
    const response = await fetch(url + "/rest/v1/rpc/track_ember_order_by_reference", {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ p_reference: reference, p_phone: phone }),
      cache: "no-store"
    });
    if (!response.ok) return NextResponse.json({ error: "Could not verify those details. Please try again." }, { status: 503 });
    const data = await response.json();
    if (!data) return NextResponse.json({ error: "We couldn't find an order matching that reference and phone number." }, { status: 404 });
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Unable to look up this order right now." }, { status: 500 });
  }
}