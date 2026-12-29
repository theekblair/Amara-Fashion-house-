import {NextResponse} from "next/server";
const cookieOptions={httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax" as const,path:"/api/kitchen",maxAge:60*60*24*30};
export async function POST(req:Request){
 try{
 const b=await req.json(),url=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return NextResponse.json({error:"Unavailable"},{status:503});
 if(b.action==="logout"){const res=NextResponse.json({ok:true});res.cookies.set("ember_session","",{...cookieOptions,maxAge:0});return res;}
 if(b.action==="restore"){
 const cookie=req.headers.get("cookie")?.split(";").map(x=>x.trim()).find(x=>x.startsWith("ember_session="))?.slice("ember_session=".length);
 if(!cookie)return NextResponse.json({error:"Sign in required"},{status:401});
 const r=await fetch(url+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:decodeURIComponent(cookie)}),cache:"no-store"});
 if(!r.ok){if(r.status!==400&&r.status!==401)return NextResponse.json({error:"Session temporarily unavailable"},{status:503});const res=NextResponse.json({error:"Sign in required"},{status:401});res.cookies.set("ember_session","",{...cookieOptions,maxAge:0});return res;}
 const d=await r.json();if(d.user?.app_metadata?.ember_staff!==true)return NextResponse.json({error:"Staff access required"},{status:403});
 const res=NextResponse.json({token:d.access_token},{headers:{"Cache-Control":"no-store"}});res.cookies.set("ember_session",d.refresh_token,cookieOptions);return res;
 }
 if(b.action==="login"){
 const r=await fetch(url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({email:b.email,password:b.password}),cache:"no-store"});
 if(!r.ok)return NextResponse.json({error:"Invalid login"},{status:401});
 const d=await r.json(); if(d.user?.app_metadata?.ember_staff!==true)return NextResponse.json({error:"Staff access required"},{status:403});
 const res=NextResponse.json({token:d.access_token},{headers:{"Cache-Control":"no-store"}});res.cookies.set("ember_session",d.refresh_token,cookieOptions);return res;
 }
 const token=req.headers.get("authorization");if(!token)return NextResponse.json({error:"Sign in required"},{status:401});
 let fn="",args={};
 if(b.action==="soldout"){fn="ember_set_menu_sold_out";args={p_item_id:b.itemId,p_sold_out:b.soldOut};}
 else if(b.action==="restaurant"){fn="ember_set_open";args={p_is_open:b.isOpen};}
 else if(b.action==="accept"){fn="ember_accept";args={p_id:b.id,p_minutes:b.minutes};}
 else if(b.action==="delay"){fn="ember_add_delay";args={p_id:b.id,p_minutes:b.minutes,p_reason:b.reason};}
 else if(b.action==="fee"){fn="ember_set_delivery_fee";args={p_id:b.id,p_fee:b.fee};}
 else if(b.action==="payment_list")fn="ember_payment_staff_list";
 else if(b.action==="payment_review"){if(b.approve!==true)return NextResponse.json({error:"Only payment confirmation is allowed"},{status:400});fn="ember_payment_review";args={p_id:b.id,p_approve:b.approve};}
 else if(b.action==="list")fn="ember_staff_orders";
 else if(b.action==="update"){fn="ember_staff_update";args={p_id:b.id,p_status:b.status,p_lat:b.lat??null,p_lng:b.lng??null};}
 else if(b.action==="rider"){fn="ember_phase5_rider";args={p_id:b.id,p_name:b.name,p_phone:b.phone};}
 else if(b.action==="renew"){fn="ember_phase5_renew";args={p_id:b.id};}
 else if(b.action==="collect"){fn="ember_collect";args={p_id:b.id,p_token:b.token};}
 else return NextResponse.json({error:"Invalid action"},{status:400});
 if(b.action==="accept"){
 const check=await fetch(url+"/rest/v1/rpc/ember_payment_staff_list",{method:"POST",headers:{apikey:key,Authorization:token,"Content-Type":"application/json"},body:"{}",cache:"no-store"});
 if(!check.ok)return NextResponse.json({error:"Unable to verify payment"},{status:403});
 const claims=await check.json();
 if(!Array.isArray(claims)||!claims.some((p:{order_id:string;status:string})=>p.order_id===b.id&&p.status==="verified"))return NextResponse.json({error:"Verify payment before starting preparation."},{status:400});
 }
 const r=await fetch(url+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:key,Authorization:token,"Content-Type":"application/json"},body:JSON.stringify(args),cache:"no-store"});
 if(!r.ok)return NextResponse.json({error:"Staff action failed. Sign in again if needed."},{status:403});
 return NextResponse.json({data:await r.json()},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Request failed"},{status:500});}
}