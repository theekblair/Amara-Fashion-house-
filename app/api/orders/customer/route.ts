import { NextResponse } from "next/server";
export async function POST(req:Request){
 try{
 const {id,phone,action,rating}=await req.json();
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return NextResponse.json({error:"Unavailable"},{status:503});
 if(typeof id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)||typeof phone!=="string"||!phone.startsWith("+256")||phone.length!==13||!Array.from(phone.slice(4)).every(c=>c>="0"&&c<="9")||!["cancel","rate","reorder","confirm_received"].includes(action))return NextResponse.json({error:"Check reference and phone number."},{status:400});
 const r=await fetch(url+"/rest/v1/rpc/ember_customer_action",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({p_id:id,p_phone:phone,p_action:action,p_rating:rating??null}),cache:"no-store"});
 if(!r.ok)return NextResponse.json({error:"Order not found or action unavailable."},{status:400});
 return NextResponse.json(await r.json(),{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Unable to complete action."},{status:500});}
}