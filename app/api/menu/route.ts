import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function GET() {
 const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key) return NextResponse.json({error:"Menu unavailable"},{status:503});
 try {
  const r=await fetch(url+"/rest/v1/ember_menu?select=id,name,category,price,description,image,sold_out&order=sort_order.asc",{headers:{apikey:key},cache:"no-store"});
  if(!r.ok) throw new Error("Menu unavailable");
  return NextResponse.json(await r.json(),{headers:{"Cache-Control":"no-store"}});
 } catch { return NextResponse.json({error:"Menu unavailable"},{status:503}); }
}
