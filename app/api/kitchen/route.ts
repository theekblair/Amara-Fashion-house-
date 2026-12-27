import {NextResponse} from "next/server";
export async function POST(req:Request){
 try{
 const b=await req.json(),url=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return NextResponse.json({error:"Unavailable"},{status:503});
 if(b.action==="login"){
 const r=await fetch(url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({email:b.email,password:b.password}),cache:"no-store"});
 if(!r.ok)return NextResponse.json({error:"Invalid login"},{status:401});
 const d=await r.json(); if(d.user?.app_metadata?.ember_staff!==true)return NextResponse.json({error:"Staff access required"},{status:403});
 return NextResponse.json({token:d.access_token},{headers:{"Cache-Control":"no-store"}});
 }
 const token=req.headers.get("authorization");if(!token)return NextResponse.json({error:"Sign in required"},{status:401});
 let fn="",args={};
 if(b.action==="accept"){fn="ember_accept";args={p_id:b.id,p_minutes:b.minutes};}
 else if(b.action==="fee"){fn="ember_set_delivery_fee";args={p_id:b.id,p_fee:b.fee};}
 else if(b.action==="list")fn="ember_staff_orders";
 else if(b.action==="update"){fn="ember_staff_update";args={p_id:b.id,p_status:b.status,p_lat:b.lat??null,p_lng:b.lng??null};}
 else if(b.action==="collect"){fn="ember_collect";args={p_id:b.id,p_token:b.token};}
 else return NextResponse.json({error:"Invalid action"},{status:400});
 const r=await fetch(url+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:key,Authorization:token,"Content-Type":"application/json"},body:JSON.stringify(args),cache:"no-store"});
 if(!r.ok)return NextResponse.json({error:"Staff action failed. Sign in again if needed."},{status:403});
 return NextResponse.json({data:await r.json()},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Request failed"},{status:500});}
}