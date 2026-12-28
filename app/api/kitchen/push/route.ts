import { NextResponse } from "next/server";

export async function GET() {
 const key=process.env.VAPID_PUBLIC_KEY;
 if(!key)return NextResponse.json({error:"Push notifications are not configured."},{status:503});
 return NextResponse.json({publicKey:key},{headers:{"Cache-Control":"public, max-age=3600"}});
}

export async function POST(req:Request) {
 try {
  const token=req.headers.get("authorization");
  if(!token?.startsWith("Bearer "))return NextResponse.json({error:"Sign in required."},{status:401});
  const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key)return NextResponse.json({error:"Service unavailable."},{status:503});
  const userRes=await fetch(url+"/auth/v1/user",{headers:{apikey:key,Authorization:token},cache:"no-store"});
  if(!userRes.ok)return NextResponse.json({error:"Please sign in again."},{status:401});
  const user=await userRes.json();
  if(user?.app_metadata?.ember_staff!==true)return NextResponse.json({error:"Kitchen staff access required."},{status:403});
  const sub=await req.json();
  if(typeof sub?.endpoint!=="string"||!sub.endpoint.startsWith("https://")||typeof sub?.keys?.p256dh!=="string"||typeof sub?.keys?.auth!=="string")return NextResponse.json({error:"Invalid push subscription."},{status:400});
  const save=await fetch(url+"/rest/v1/kitchen_push_subscriptions?on_conflict=endpoint",{
   method:"POST",headers:{apikey:key,Authorization:token,"Content-Type":"application/json",Prefer:"resolution=merge-duplicates,return=minimal"},
   body:JSON.stringify({user_id:user.id,endpoint:sub.endpoint,p256dh:sub.keys.p256dh,auth:sub.keys.auth}),cache:"no-store"
  });
  if(!save.ok)return NextResponse.json({error:"Could not save this device."},{status:save.status});
  return NextResponse.json({ok:true});
 } catch { return NextResponse.json({error:"Could not register this device."},{status:500}); }
}

export async function DELETE(req:Request) {
 try {
  const token=req.headers.get("authorization");
  if(!token?.startsWith("Bearer "))return NextResponse.json({error:"Sign in required."},{status:401});
  const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key)return NextResponse.json({error:"Service unavailable."},{status:503});
  const body=await req.json();
  if(typeof body?.endpoint!=="string")return NextResponse.json({error:"Invalid endpoint."},{status:400});
  const del=await fetch(url+"/rest/v1/kitchen_push_subscriptions?endpoint=eq."+encodeURIComponent(body.endpoint),{method:"DELETE",headers:{apikey:key,Authorization:token},cache:"no-store"});
  if(!del.ok)return NextResponse.json({error:"Could not remove this device."},{status:400});
  return NextResponse.json({ok:true});
 } catch { return NextResponse.json({error:"Could not remove this device."},{status:500}); }
}
