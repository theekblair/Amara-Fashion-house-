import {notifyKitchen} from "../kitchen-notify";
import { NextResponse } from "next/server";
export const dynamic="force-dynamic";
export async function POST(req:Request){
 try{
 const b=await req.json(),url=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return NextResponse.json({error:"Payments unavailable"},{status:503});
 if(b.action==="codes")return NextResponse.json({mtn:process.env.EMBER_MTN_MERCHANT_CODE||"DEMO-MTN-001",airtel:process.env.EMBER_AIRTEL_MERCHANT_CODE||"DEMO-AIRTEL-002"},{headers:{"Cache-Control":"no-store"}});
 const reference=typeof b.reference==="string"?b.reference.trim().toUpperCase():"";
 const phone=typeof b.phone==="string"?b.phone.replace(/\D/g,"").replace(/^0/,"256"):"";
 if(!/^EMB-[A-F0-9]{8}$/.test(reference)||!/^256[347]\d{8}$/.test(phone))return NextResponse.json({error:"Enter your order reference and checkout phone."},{status:400});
 let fn="",args:Record<string,unknown>={p_reference:reference,p_phone:phone};
 if(b.action==="status")fn="ember_payment_status";
 else if(b.action==="submit"){
 if(!["mtn","airtel","cash"].includes(b.method)||!Number.isInteger(b.amount)||b.amount<1||b.amount>10000000)return NextResponse.json({error:"Invalid payment details"},{status:400});
 fn="ember_payment_submit";args={...args,p_method:b.method,p_transaction:typeof b.transaction==="string"?b.transaction:"",p_sender:typeof b.sender==="string"?b.sender:"",p_amount:b.amount};
 }else return NextResponse.json({error:"Invalid action"},{status:400});
 const r=await fetch(url+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify(args),cache:"no-store"});
 if(!r.ok)return NextResponse.json({error:"Could not save payment. Check the amount and details, or contact the kitchen."},{status:400});
 const result=await r.json();
 if(b.action==="submit")await notifyKitchen({id:reference});
 return NextResponse.json(result,{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Payment request failed"},{status:500});}
}
