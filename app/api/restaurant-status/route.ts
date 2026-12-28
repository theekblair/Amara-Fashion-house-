import {NextResponse} from "next/server";
export const dynamic="force-dynamic";
export async function GET(){
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return NextResponse.json({error:"Unavailable"},{status:503});
 try{
 const r=await fetch(url+"/rest/v1/ember_restaurant_settings?select=is_open& id=eq.true".replace("& id","&id"),{headers:{apikey:key},cache:"no-store"});
 if(!r.ok)throw Error();
 const rows=await r.json();
 return NextResponse.json({is_open:rows[0]?.is_open??true},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Status unavailable"},{status:503});}
}