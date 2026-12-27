import { NextResponse } from "next/server";
export async function POST(req:Request) {
 const number=(process.env.WHATSAPP_NUMBER||"").replace(/\D/g,"");
 if(!/^\d{10,15}$/.test(number)) return NextResponse.json({error:"WhatsApp ordering is not configured."},{status:503});
 const data=await req.formData();
 const message=String(data.get("message")||"").slice(0,4000);
 if(!message) return NextResponse.json({error:"Empty order"},{status:400});
 return NextResponse.redirect("https://wa.me/"+number+"?text="+encodeURIComponent(message),303);
}