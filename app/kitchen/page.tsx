"use client";
import KitchenPayments from "./payments";
import React,{useState,useEffect,useCallback,useRef} from "react";
type Payment={order_id:string;method:string;status:string;amount:number;transaction_id:string|null;sender_phone:string|null;verified_at:string|null};
type MenuItem={id:number,name:string,category:string,price:number,sold_out:boolean};
type Order={customer_confirmed_at?:string|null;customer_rating?:number|null;id:string;customer_name:string;contact_phone:string;prep_ends_at:string|null;fulfillment:string;address:string;items:{name:string;qty:number;price:number}[];notes:string;status:string;created_at:string;delivery_fee:number|null;delivery_token?:string|null;delay_reason?:string|null;rider_name?:string|null;rider_phone?:string|null;pickup_expires_at?:string|null;pickup_display_token?:string|null};
const money=(n:number)=>"UGX "+n.toLocaleString("en-UG");
const shortOrder=(id:string)=>"EMB-"+id.slice(-8).toUpperCase();
export default function Kitchen(){
 const [email,E]=useState(""),[password,P]=useState(""),[token,T]=useState(""),[orders,O]=useState<Order[]>([]),[error,X]=useState(""),[notice,N]=useState(""),[fees,F]=useState<Record<string,string>>({}),[minutes,M]=useState<Record<string,number>>({}),[filter,V]=useState("Pending"),[busy,B]=useState(false),[pushStatus,PS]=useState("");

 const [menuItems,MI]=useState<MenuItem[]>([]),[restaurantOpen,RO]=useState(true),[controlsBusy,CB]=useState(false);
 const [payments,SP]=useState<Payment[]>([]);
 const [tab,setTab]=useState<"Orders"|"Payments"|"Controls">("Payments");
 const [collectionCodes,CC]=useState<Record<string,string>>({});
 const [riders,SR]=useState<Record<string,{name:string,phone:string}>>({});
 const seen=useRef<Set<string>|null>(null);
 const [now,setNow]=useState(Date.now()),[delayM,D]=useState<Record<string,number>>({}),[reasons,R]=useState<Record<string,string>>({});
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t);},[]);
 const overdue=orders.filter(o=>o.status==="preparing"&&o.prep_ends_at&&Date.parse(o.prep_ends_at)<=now).length;
 const approvedOrders=orders.filter(o=>payments.some(p=>p.order_id===o.id&&p.status==="verified"));
 const pending=approvedOrders.filter(o=>o.status==="pending").length;
 const working=approvedOrders.filter(o=>o.status==="preparing").length;
 const awaitingPayment=payments.filter(p=>p.status==="pending"||p.status==="cash_due").length;
 const [restoring,setRestoring]=useState(true);
 useEffect(()=>{if(!token||!("serviceWorker" in navigator)||!("Notification" in window))return;let active=true;void navigator.serviceWorker.getRegistration("/kitchen").then(async reg=>{if(reg&&Notification.permission==="granted"&&await reg.pushManager.getSubscription()&&active)PS("Notifications enabled on this device.");}).catch(()=>{});return()=>{active=false;};},[token]);
 useEffect(()=>{let active=true;fetch("/api/kitchen",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"restore"})}).then(async r=>{if(r.ok){const d=await r.json();if(active)T(d.token);}}).catch(()=>{}).finally(()=>{if(active)setRestoring(false);});return()=>{active=false;};},[]);
 useEffect(()=>{if(!token)return;const timer=setInterval(()=>{fetch("/api/kitchen",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"restore"})}).then(async r=>{if(r.ok){const d=await r.json();T(d.token);}}).catch(()=>{});},45*60*1000);return()=>clearInterval(timer);},[token]);

 const audioContext=useRef<AudioContext|null>(null);
 const audioBuffer=useRef<AudioBuffer|null>(null);
 const audioSource=useRef<AudioBufferSourceNode|null>(null);
 const audioGain=useRef<GainNode|null>(null);
 const ringRef=useRef(false);
 const [audioError,AE]=useState("");
 const shouldRing=!!token&&payments.some(p=>p.status==="pending"&&orders.some(o=>o.id===p.order_id&&o.status!=="cancelled"));
 useEffect(()=>{ringRef.current=shouldRing;const ctx=audioContext.current,gain=audioGain.current;if(ctx&&gain)gain.gain.setValueAtTime(shouldRing?1:0,ctx.currentTime);},[shouldRing]);
 function unlockBell(){
  try{
   const ctx=audioContext.current??new AudioContext();audioContext.current=ctx;
   void ctx.resume().then(async()=>{
    if(!audioBuffer.current){const res=await fetch("/Realbell.mp4");if(!res.ok)throw Error("Bell audio unavailable");audioBuffer.current=await ctx.decodeAudioData(await res.arrayBuffer());}
    if(!audioSource.current){const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=audioBuffer.current;source.loop=true;gain.gain.value=ringRef.current?1:0;source.connect(gain);gain.connect(ctx.destination);source.start();audioSource.current=source;audioGain.current=gain;}
    AE("");
   }).catch(()=>AE("Bell audio could not start. Tap the dashboard to retry."));
  }catch{AE("Bell audio is unavailable on this browser.");}
 }
 useEffect(()=>{if(!token)return;const unlock=()=>{if(!audioContext.current||audioContext.current.state!=="running"||!audioSource.current)unlockBell();};window.addEventListener("pointerdown",unlock);window.addEventListener("keydown",unlock);const resume=()=>{if(document.visibilityState==="visible"&&audioContext.current?.state==="suspended")void audioContext.current.resume().catch(()=>AE("Tap the dashboard to restore the bell."));};document.addEventListener("visibilitychange",resume);return()=>{window.removeEventListener("pointerdown",unlock);window.removeEventListener("keydown",unlock);document.removeEventListener("visibilitychange",resume);};},[token]);
 const call=useCallback(async(action:string,extra:object={},t=token)=>{const r=await fetch("/api/kitchen",{method:"POST",headers:{"Content-Type":"application/json",...(t?{Authorization:"Bearer "+t}:{})},body:JSON.stringify({action,...extra})});const d=await r.json();if(!r.ok)throw Error(d.error||"Request failed");return d;},[token]);
 const refreshing=useRef(false);
 const refresh=useCallback(async()=>{if(refreshing.current)return;refreshing.current=true;try{
  const [d,p]=await Promise.all([call("list"),call("payment_list")]);
  const claims:Payment[]=Array.isArray(p.data)?p.data:[];SP(claims);
  const list:Order[]=Array.isArray(d.data)?d.data:[];
  if(claims.some(x=>x.status==="pending"))N("Payment awaiting verification");
  else if(list.some(o=>o.status==="pending"&&claims.some(x=>x.order_id===o.id&&x.status==="verified")))N("Paid order waiting to be worked on");else N("");
  seen.current=new Set(list.map(o=>o.id));O(list);X("");
 }catch(e){X(e instanceof Error?e.message:"Unable to refresh");}finally{refreshing.current=false;}},[call]);
 useEffect(()=>{if(!token)return;void refresh();const timer=setInterval(()=>{if(document.visibilityState==="visible")void refresh();},5000);const resume=()=>{if(document.visibilityState==="visible")void refresh();};document.addEventListener("visibilitychange",resume);return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",resume);};},[token,refresh]);
 useEffect(()=>{if(!token||tab!=="Controls")return;let active=true;void Promise.all([fetch("/api/menu",{cache:"no-store"}).then(r=>r.json()),fetch("/api/restaurant-status",{cache:"no-store"}).then(r=>r.json())]).then(([m,st])=>{if(!active)return;if(Array.isArray(m))MI(m);if(typeof st.is_open==="boolean")RO(st.is_open);}).catch(()=>{if(active)X("Could not load restaurant controls");});return()=>{active=false;};},[token,tab,controlsBusy]);
 useEffect(()=>{if("serviceWorker" in navigator){void navigator.serviceWorker.register("/kitchen-sw.js",{scope:"/kitchen"}).catch(()=>{});}},[]);

 const pendingCount=pending;
 async function control(action:string,extra:object){CB(true);try{const d=await call(action,extra);if(!d.data)throw Error("Could not save kitchen setting");await refresh();}catch(e){X(e instanceof Error?e.message:"Setting update failed");}finally{CB(false);}}
 async function enableNotifications(){
  PS("Setting up notifications…");X("");
  try{
   if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window))throw Error("This browser does not support push notifications.");
   const permission=await Notification.requestPermission();
   if(permission!=="granted")throw Error("Notifications were not allowed. Enable them in Chrome site settings.");
   const keyRes=await fetch("/api/kitchen/push",{cache:"no-store"}),keyData=await keyRes.json();
   if(!keyRes.ok||!keyData.publicKey)throw Error(keyData.error||"Push is not configured.");
   const registration=await navigator.serviceWorker.ready;
   let subscription=await registration.pushManager.getSubscription();
   if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(keyData.publicKey.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-keyData.publicKey.length%4)%4)),c=>c.charCodeAt(0))});
   const saved=await fetch("/api/kitchen/push",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify(subscription.toJSON())});
   const result=await saved.json();if(!saved.ok)throw Error(result.error||"Could not register this device.");
   PS("Notifications enabled on this device.");
  }catch(e){PS("");X(e instanceof Error?e.message:"Could not enable notifications.");}
 }
 async function login(e:React.FormEvent){e.preventDefault();unlockBell(); B(true);try{const d=await call("login",{email,password},"");T(d.token);P("");X("");}catch(e){X(e instanceof Error?e.message:"Login failed");}finally{B(false);}}
 async function run(action:string,extra:object){B(true);try{const d=await call(action,extra);if(!d.data)throw Error(action==="collect"?"Incorrect or expired pickup code. Try again or issue a replacement.":"Action could not be completed");await refresh();}catch(e){X(e instanceof Error?e.message:"Action failed");}finally{B(false);}}
 function signout(){void fetch("/api/kitchen",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"logout"})});T("");O([]);SP([]);seen.current=null;N("");X("");}
 const groups=["All","Pending","Preparing","Ready","Dispatched","Completed"];
 const matches=(o:Order,g:string)=>g==="All"||o.status===(g==="Completed"?(o.fulfillment==="pickup"?"collected":"delivered"):g.toLowerCase());
 const shown=approvedOrders.filter(o=>matches(o,filter)).sort((a,b)=>{
  const pa=payments.find(p=>p.order_id===a.id),pb=payments.find(p=>p.order_id===b.id);
  return Date.parse(pa?.verified_at||a.created_at)-Date.parse(pb?.verified_at||b.created_at)||Date.parse(a.created_at)-Date.parse(b.created_at)||a.id.localeCompare(b.id);
 });
 return <main className="kitchen"><div className="kitchen-top"><div className="brand"><span className="mark">E</span><div>EMBER <small>KITCHEN · STAFF</small></div></div></div>
 {restoring?<p>Opening kitchen…</p>:!token?<section className="kitchen-login"><span className="eyebrow">STAFF AREA</span><h2>Kitchen sign in</h2><p>Sign in to verify payments and manage approved orders.</p><form onSubmit={login}><label htmlFor="staff-email">Email</label><input id="staff-email" type="email" required value={email} onChange={e=>E(e.target.value)}/><label htmlFor="staff-password">Password</label><input id="staff-password" type="password" required value={password} onChange={e=>P(e.target.value)}/><button className="send" disabled={busy}>{busy?"Signing in…":"Sign in"}</button></form>{error&&<p role="alert">{error}</p>}</section>:<>
 <div className="kitchen-heading"><div><span className="eyebrow">STAFF DASHBOARD</span><h2>Kitchen orders</h2><p>Payments must be verified before orders enter the kitchen queue. Refreshes every 5 seconds.</p></div><div className="kitchen-actions"><button className="outline" onClick={signout}>Sign out</button></div></div>
 {audioError&&<p role="alert">{audioError}</p>}
 {overdue>0&&<p role="alert" className="order-warning">🔔 {overdue} preparation order(s) overdue</p>}{error&&<p role="alert">{error}</p>}{notice&&<p role="alert" className="order-warning">🔔 {notice} · {pendingCount} pending</p>}{pushStatus!=="Notifications enabled on this device."&&<section className="kitchen-login kitchen-alert-setup" style={{marginBottom:12}}><h3>Order alerts</h3><p>Enable notifications once on this device to receive new-order alerts even when the kitchen page is closed.</p><button className="send" disabled={busy||pushStatus.startsWith("Setting")} onClick={enableNotifications}>{pushStatus==="Notifications enabled on this device."?"Notifications enabled":"Enable notifications on this device"}</button>{pushStatus&&<p role="status">{pushStatus}</p>}</section>}
 <nav className="staff-tabs" aria-label="Dashboard sections">{(["Orders","Payments","Controls"] as const).map(t=><button key={t} aria-current={tab===t?"page":undefined} className={tab===t?"active":""} onClick={()=>setTab(t)}>{t}</button>)}</nav>
 {tab==="Payments"&&<KitchenPayments token={token} orders={orders} claims={payments} onRefresh={refresh}/>}
 {tab==="Controls"&&<>
 <details className="kitchen-settings kitchen-disclosure"><summary>Restaurant controls &amp; menu availability</summary><h3>Restaurant controls</h3><p>Customer ordering is currently <strong>{restaurantOpen?"OPEN":"CLOSED"}</strong>.</p><button className="send" disabled={controlsBusy} onClick={()=>control("restaurant",{isOpen:!restaurantOpen})}>{restaurantOpen?"Close restaurant to new orders":"Reopen restaurant for orders"}</button><h3>Menu availability</h3>{menuItems.map(item=><div key={item.id} className="line"><div><b>{item.name}</b><small>{item.category}</small></div><button className="outline" disabled={controlsBusy} onClick={()=>control("soldout",{itemId:item.id,soldOut:!item.sold_out})}>{item.sold_out?"Mark available":"Mark sold out"}</button></div>)}</details></>}
 {tab==="Orders"&&<>
 <h3 className="kitchen-section-title">Order queue</h3>
 <div className="kitchen-stats">{groups.slice(1).map(g=><button key={g} className={filter===g?"selected":""} onClick={()=>V(g)}><strong>{approvedOrders.filter(o=>matches(o,g)).length}</strong><span>{g}</span></button>)}</div>
 <nav className="kitchen-filters">{groups.map(g=><button key={g} className={filter===g?"active":""} onClick={()=>V(g)}>{g}</button>)}</nav>
 {!shown.length&&<p className="kitchen-empty">No orders in this view.</p>}
 <div className="kitchen-grid">{shown.map(o=><article className="kitchen-card" key={o.id}>
 <div className="kitchen-card-head"><span className={"order-status status-"+o.status}>{o.status}</span><span>{o.fulfillment}</span></div>
 <h3>{o.customer_name}</h3><p className="order-meta">#{shortOrder(o.id)} · {new Date(o.created_at).toLocaleString()}</p>
 <p><a href={"tel:"+o.contact_phone}>{o.contact_phone}</a></p>
 {o.status==="pending"&&Date.now()-new Date(o.created_at).getTime()>240000&&<p className="order-warning">Confirmation overdue</p>}
 {(()=>{const p=payments.find(p=>p.order_id===o.id);return <div className="payment-summary"><h4>Payment details</h4>{p?<><p><b>Status:</b> {p.status==="verified"?"Confirmed":p.status==="cash_due"?"Cash due":p.status==="pending"?"Awaiting confirmation":p.status}</p><p><b>Method:</b> {p.method==="mtn"?"MTN MoMo":p.method==="airtel"?"Airtel Money":p.method}</p><p><b>Amount:</b> {money(p.amount)}</p>{p.transaction_id&&<p><b>Transaction ID:</b> {p.transaction_id}</p>}{p.sender_phone&&<p><b>Sender:</b> {p.sender_phone}</p>}{p.verified_at&&<p><b>Confirmed:</b> {new Date(p.verified_at).toLocaleString()}</p>}{p.status==="pending"&&<><p>Match the payment in the merchant account first.</p><button disabled={busy} onClick={()=>run("payment_review",{id:o.id,approve:true})}>Confirm payment received</button></>}</>:<p>No payment details available yet.</p>}</div>})()}
 <div className="order-items">{o.items.map((i,n)=><div key={n}><span>{i.qty} × {i.name}</span><strong>{money(i.qty*i.price)}</strong></div>)}</div>
 {o.notes&&<p className="order-notes"><b>Add-ons:</b> {o.notes}</p>}
 {o.fulfillment==="delivery"&&<><p><b>Delivery area:</b> {o.address}</p>{o.delivery_token&&<p><b>Delivery token:</b> <strong style={{fontSize:24,letterSpacing:3}}>{o.delivery_token}</strong></p>}</>}
 <p><b>Food subtotal:</b> {money(o.items.reduce((s,i)=>s+i.qty*i.price,0))}</p>
 <p><b>Total:</b> {o.fulfillment==="delivery"&&o.delivery_fee==null?"Awaiting delivery fee":money(o.items.reduce((s,i)=>s+i.qty*i.price,0)+(o.delivery_fee??0))}</p>
 {o.customer_confirmed_at?<p role="status"><strong>Order received</strong>{o.customer_rating!=null&&<> · {o.customer_rating}/5 ★</>}</p>:<>
 {o.fulfillment==="delivery"&&!["delivered","collected","cancelled"].includes(o.status)&&<div className="order-controls"><label>Delivery fee (UGX)<input type="number" min="0" max="1000000" value={fees[o.id]??(o.delivery_fee==null?"":String(o.delivery_fee))} onChange={e=>F(old=>({...old,[o.id]:e.target.value}))}/></label><button disabled={busy} onClick={()=>{const raw=fees[o.id]??(o.delivery_fee==null?"":String(o.delivery_fee)),fee=Number(raw);if(!raw.trim()||!Number.isInteger(fee)||fee<0||fee>1000000){X("Enter a valid fee");return;}run("fee",{id:o.id,fee});}}>Save fee</button></div>}
 
 {o.status==="preparing"&&o.prep_ends_at&&<div className="order-controls">
 <strong className={Date.parse(o.prep_ends_at)<=now?"order-warning":""}>{Date.parse(o.prep_ends_at)<=now?"Preparation overdue":"Time remaining"} · {Math.floor(Math.max(0,Math.ceil((Date.parse(o.prep_ends_at)-now)/1000))/60)}:{String(Math.max(0,Math.ceil((Date.parse(o.prep_ends_at)-now)/1000))%60).padStart(2,"0")}</strong>
 <p>Estimated ready: {new Date(o.prep_ends_at).toLocaleTimeString()}</p>
 {o.delay_reason&&<p>Delay: {o.delay_reason}</p>}
 <label>Extra minutes<input type="number" min={1} max={180} value={delayM[o.id]??5} onChange={e=>D(old=>({...old,[o.id]:Number(e.target.value)}))}/></label>
 <label>Delay reason<select value={reasons[o.id]??"Busy kitchen"} onChange={e=>R(old=>({...old,[o.id]:e.target.value}))}>{["Busy kitchen","Ingredient preparation","Equipment delay","Other"].map(r=><option key={r}>{r}</option>)}</select></label>
 <button disabled={busy} onClick={()=>{const m=delayM[o.id]??5;if(!Number.isInteger(m)||m<1||m>180){X("Enter 1–180 extra minutes");return;}run("delay",{id:o.id,minutes:m,reason:reasons[o.id]??"Busy kitchen"});}}>Add delay</button>
 <button disabled={busy} onClick={()=>run("update",{id:o.id,status:"ready"})}>Mark ready</button>
 </div>}
 {o.fulfillment==="delivery"&&["pending","preparing","ready","dispatched"].includes(o.status)&&<div className="order-controls">
 {o.rider_name&&<p>Rider: <b>{o.rider_name}</b> · <a href={"tel:"+o.rider_phone}>Call rider</a></p>}
 {o.status!=="dispatched"&&<><label>Rider name<input value={riders[o.id]?.name??o.rider_name??""} onChange={e=>SR(old=>({...old,[o.id]:{name:e.target.value,phone:old[o.id]?.phone??o.rider_phone??""}}))}/></label>
 <label>Rider phone<input type="tel" value={riders[o.id]?.phone??o.rider_phone??""} onChange={e=>SR(old=>({...old,[o.id]:{name:old[o.id]?.name??o.rider_name??"",phone:e.target.value}}))}/></label>
 <button disabled={busy} onClick={()=>{const v=riders[o.id]??{name:o.rider_name??"",phone:o.rider_phone??""};let p=v.phone.replace(/[\s()-]/g,"");if(p.startsWith("0"))p="+256"+p.slice(1);else if(p.startsWith("256"))p="+"+p;if(!v.name.trim()||!/^\+256[347]\d{8}$/.test(p)){X("Enter rider name and valid Ugandan phone number");return;}run("rider",{id:o.id,name:v.name,phone:p});}}>Save rider</button></>}
 {o.status==="ready"&&<button disabled={busy||!o.rider_name} onClick={()=>run("update",{id:o.id,status:"dispatched"})}>Dispatch with rider</button>}
 </div>}
 {o.fulfillment==="pickup"&&["pending","preparing","ready"].includes(o.status)&&<div className="order-controls"><small>Pickup code expires: {o.pickup_expires_at?new Date(o.pickup_expires_at).toLocaleString():"—"}</small><button disabled={busy} onClick={()=>run("renew",{id:o.id})}>Generate new pickup code</button></div>}
 <div className="order-controls">
 {o.status==="pending"&&payments.some(p=>p.order_id===o.id&&p.status==="verified")&&<><label>Preparation minutes<input type="number" min={1} max={180} value={minutes[o.id]??20} onChange={e=>M(old=>({...old,[o.id]:Number(e.target.value)}))}/></label><button disabled={busy} onClick={()=>{const m=minutes[o.id]??20;if(!Number.isInteger(m)||m<1||m>180){X("Enter 1–180 minutes");return;}run("accept",{id:o.id,minutes:m});}}>Accept & start</button></>}
 

 {o.status==="dispatched"&&<button disabled={busy} onClick={()=>run("update",{id:o.id,status:"delivered"})}>Mark delivered</button>}
 {o.fulfillment==="pickup"&&o.status==="ready"&&<><label>Customer collection code<input inputMode="numeric" autoComplete="off" value={collectionCodes[o.id]??""} onChange={e=>CC(old=>({...old,[o.id]:e.target.value.trim()}))} placeholder="Enter code from customer"/></label><button disabled={busy||!collectionCodes[o.id]?.trim()} onClick={()=>run("collect",{id:o.id,token:collectionCodes[o.id]})}>Verify & collect</button></>}
 </div></>}
 </article>)}</div></>}</>}
 <style>{`.payment-summary{border:1px solid #d8d8d8;border-radius:10px;padding:12px;margin:12px 0;background:#f7f7f7;color:#222}.payment-summary h4{margin:0 0 8px}.payment-summary p{margin:5px 0}.payment-summary button{margin-top:8px}.staff-tabs{display:flex;gap:8px;position:sticky;top:0;z-index:5;background:#fff;padding:10px 0;border-bottom:1px solid #ddd}.staff-tabs button{flex:1;border:1px solid #d5d5d5;background:#fff;color:#222;border-radius:10px;padding:12px 6px;font-weight:700;cursor:pointer}.staff-tabs button.active{background:#27231f;color:#fff;border-color:#27231f}.kitchen .kitchen-disclosure summary{cursor:pointer;font-weight:700;padding:8px 0}.kitchen .kitchen-section-title{margin:24px 0 10px}.kitchen .kitchen-alert-setup{padding:14px}.kitchen .kitchen-card .order-controls:empty{display:none}.kitchen .kitchen-card .order-controls{margin-top:12px}.kitchen .kitchen-card-head{gap:8px;flex-wrap:wrap}.kitchen .kitchen-grid{align-items:start}.kitchen .kitchen-card{min-width:0;overflow-wrap:anywhere}.kitchen .kitchen-filters{display:flex;flex-wrap:wrap;gap:6px}.kitchen .kitchen-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:8px}.kitchen .kitchen-stats button{min-width:0}.kitchen .kitchen-settings{margin:12px 0}.kitchen .kitchen-card .order-meta{font-size:.85rem}.kitchen .kitchen-card .order-items{border-top:1px solid #ddd;border-bottom:1px solid #ddd;padding:10px 0}.kitchen .kitchen-card .order-controls{border-top:1px solid #ddd;padding-top:10px}.kitchen .kitchen-card .order-controls button{min-height:42px}`}</style>
 </main>;
}
