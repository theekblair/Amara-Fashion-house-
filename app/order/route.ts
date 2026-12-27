import { NextResponse } from "next/server";
export async function POST() { return NextResponse.json({error:"This ordering route is no longer available."},{status:410}); }
