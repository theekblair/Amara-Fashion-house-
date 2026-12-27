import { NextResponse } from "next/server";
export async function POST(request:Request){
 try{
 const {id}=await request.json(); const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key||typeof id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return NextResponse.json({error:"Invalid reference"},{status:400});
 const r=await fetch(url+"/rest/v1/rpc/track_ember_order",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({p_id:id}),cache:"no-store"});
 if(!r.ok) return NextResponse.json({error:"Unable to track order"},{status:503});
 const data=await r.json(); if(!data)return NextResponse.json({error:"Order not found"},{status:404});
 return NextResponse.json(data,{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Unable to track order"},{status:500});}
}