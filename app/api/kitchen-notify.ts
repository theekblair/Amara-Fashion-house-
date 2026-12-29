import 'server-only';
export async function notifyKitchen(order: any) {
 const url=process.env.SUPABASE_URL, key=process.env.supabasekey;
 const publicKey=process.env.VAPID_PUBLIC_KEY, privateKey=process.env.VAPID_PRIVATE_KEY;
 if(!url||!key||!publicKey||!privateKey)return;
 try {
  const webpush=(await import("web-push")).default;
  webpush.setVapidDetails(process.env.VAPID_SUBJECT||"https://fashionamara.vercel.app",publicKey,privateKey);
  const response=await fetch(url+"/rest/v1/kitchen_push_subscriptions?select=endpoint,p256dh,auth",{headers:{apikey:key,Authorization:"Bearer "+key},cache:"no-store"});
  if(!response.ok)return;
  const subscriptions=await response.json();
  await Promise.allSettled(subscriptions.map(async (s:any)=>{
   try {
    await webpush.sendNotification({endpoint:s.endpoint,keys:{p256dh:s.p256dh,auth:s.auth}},JSON.stringify({title:"New Ember Kitchen order",body:"A new customer order is waiting. Open the kitchen dashboard.",id:String(order?.id||"new-order")}),{TTL:60});
   } catch(e:any) {
    if(e?.statusCode===404||e?.statusCode===410) {
     await fetch(url+"/rest/v1/kitchen_push_subscriptions?endpoint=eq."+encodeURIComponent(s.endpoint),{method:"DELETE",headers:{apikey:key,Authorization:"Bearer "+key},cache:"no-store"});
    }
   }
  }));
 } catch {}
}
