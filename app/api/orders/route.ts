import { NextResponse } from "next/server";

export async function POST(request: Request) {
 try {
  const b=await request.json();
  if(typeof b.firstName!=="string"||typeof b.lastName!=="string"||!b.firstName.trim()||!b.lastName.trim()||b.firstName.trim().length>39||b.lastName.trim().length>40||typeof b.phone!=="string"||!/^\+256[347]\d{8}$/.test(b.phone)) return NextResponse.json({error:"Enter both names and a valid Ugandan phone number."},{status:400});
  b.name=b.firstName.trim()+" "+b.lastName.trim();
  const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key) return NextResponse.json({error:"Ordering is temporarily unavailable."},{status:503});
  const res=await fetch(url+"/rest/v1/rpc/submit_ember_order",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({p_name:b.name,p_phone:b.phone,p_mode:b.mode,p_address:b.address||"",p_items:b.items,p_notes:b.notes||""}),cache:"no-store"});
  if(!res.ok) return NextResponse.json({error:"Could not submit order. Check your details and try again."},{status:400});
  const order=await res.json();
  return NextResponse.json(order);
 } catch { return NextResponse.json({error:"Could not submit order. Please try again."},{status:500}); }
}