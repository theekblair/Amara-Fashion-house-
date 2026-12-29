"use client";
import { useEffect, useState } from "react";
import PaymentCustomer from "../payment-customer";
import CustomerActions from "../customer-actions";

type OrderItem={id?:number,name:string,qty:number,price:number};
type Order={
 id:string; customer_confirmed_at?:string|null; customer_name:string; contact_phone:string; status:string; fulfillment:string;
 address:string|null; items:OrderItem[]; token:string|null; pickup_expires_at:string|null;
 rider_name:string|null; rider_phone:string|null; prep_minutes:number|null; prep_ends_at:string|null; delay_reason:string|null;
 delivery_fee:number|null; subtotal:number; total:number|null;
};
const money=(n:number)=>"UGX "+Number(n||0).toLocaleString("en-UG");
const stages=(fulfillment:string)=>fulfillment==="delivery"
 ? ["pending","preparing","ready","dispatched","delivered"]
 : ["pending","preparing","ready","collected"];
const labels=(fulfillment:string)=>fulfillment==="delivery"
 ? ["Order received","Being prepared","Ready for dispatch","On the way","Delivered"]
 : ["Order received","Being prepared","Ready for pickup","Collected"];

export default function TrackPage(){
 const [reference,setReference]=useState("");
 const [phone,setPhone]=useState("");
 const [order,setOrder]=useState<Order|null>(null);
 const [error,setError]=useState("");
 const [busy,setBusy]=useState(false);
 const [now,setNow]=useState(Date.now());
 const [autoLookup,setAutoLookup]=useState(false);
 useEffect(()=>{try{const raw=sessionStorage.getItem("ember-track-order");if(!raw)return;sessionStorage.removeItem("ember-track-order");const saved=JSON.parse(raw);if(typeof saved.reference==="string"&&typeof saved.phone==="string"){setReference(saved.reference);setPhone(saved.phone);setAutoLookup(true);}}catch{}},[]);
 const normalizedPhone=phone.replace(/\D/g,"").replace(/^0/,"256");
 async function findOrder(e?:React.FormEvent){
  e?.preventDefault();setBusy(true);setError("");setOrder(null);
  try{
   const ref=reference.trim().toUpperCase();
   const res=await fetch("/api/orders/track",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reference:ref,phone:normalizedPhone})});
   const data=await res.json();if(!res.ok)throw new Error(data.error||"We couldn't find that order.");
   setOrder(data);
  }catch(err){setError(err instanceof Error?err.message:"Unable to find your order.");}
  finally{setBusy(false);}
 }
 useEffect(()=>{if(autoLookup&&reference&&phone){setAutoLookup(false);void findOrder();}},[autoLookup,reference,phone]);
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t);},[]);
 useEffect(()=>{if(!order)return;const t=setInterval(async()=>{try{const res=await fetch("/api/orders/track",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reference,phone:normalizedPhone})});if(res.ok)setOrder(await res.json());}catch{}},15000);return()=>clearInterval(t);},[order?.id,reference,normalizedPhone]);
 const reset=()=>{setOrder(null);setError("");};
 const currentStages=order?stages(order.fulfillment):[];
 const current=order?currentStages.indexOf(order.status):-1;
 const cancelled=order?.status==="cancelled";
 return <main className="track-shell">
  <header className="track-header"><a className="track-brand" href="/"> <span className="track-mark">E</span><span>EMBER <small>KITCHEN</small></span></a><a className="track-back" href="/">Back to menu</a></header>
  <section className="track-intro"><span className="track-kicker">EMBER KITCHEN · ORDER UPDATES</span><h1>Track your order.</h1><p>Enter the details printed on your receipt to securely find your order.</p></section>
  {!order?<section className="track-lookup">
   <div className="track-card-icon">⌕</div><h2>Find your order</h2><p className="track-muted">Your reference and phone number are both on your receipt.</p>
   <form onSubmit={findOrder}>
    <label htmlFor="track-ref">Receipt reference</label><input id="track-ref" required autoCapitalize="characters" value={reference} onChange={e=>setReference(e.target.value.toUpperCase())} placeholder="EMB-XXXXXXXX" maxLength={12}/>
    <label htmlFor="track-phone">Phone number used at checkout</label><input id="track-phone" required type="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="07XXXXXXXX or +2567XXXXXXXX"/>
    <small className="track-hint">Use the same Ugandan number you entered when placing the order.</small>
    {error&&<p className="track-error" role="alert">{error}</p>}
    <button className="track-submit" disabled={busy||!reference.trim()||!phone.trim()}>{busy?"Checking your details…":"Find my order →"}</button>
   </form>
   <p className="track-help">Can't find your receipt? Contact Ember Kitchen and have your order details ready.</p>
  </section>:<section className="track-result">
   <aside className="track-contact"><div><span className="track-kicker">NEED HELP?</span><strong>Contact Ember Kitchen</strong><p>For questions about your order or a delay, contact the restaurant.</p></div><div className="track-contact-number"><small>RESTAURANT PHONE</small><strong>+256 000 000 000</strong><em>Demo placeholder — not an active phone number.</em></div></aside>
   <aside className="track-call-notice"><strong>Expect a call from us within 5 minutes after your order is marked ready.</strong><p>If you don’t receive a call, please contact us for assistance.</p></aside>
   <div className="track-result-top"><div><span className="track-kicker">ORDER DETAILS</span><h2>Your order</h2><p className="track-ref">#{ "EMB-"+order.id.replace(/-/g,"").slice(-8).toUpperCase()}</p></div><button className="track-change" onClick={reset}>Look up another</button></div>
   <div className="track-status-card"><div className="track-status-head"><div><span className="track-muted">CURRENT STATUS</span><h2>{cancelled?"Order cancelled":labels(order.fulfillment)[Math.max(0,current)]||order.status.replace(/_/g," ")}</h2></div><span className={"track-status-pill "+(cancelled?"cancelled":"")}>{order.status.replace(/_/g," ")}</span></div>
    {cancelled?<><p className="track-muted">The restaurant couldn't proceed with this order.</p>{order.delay_reason&&<p className="track-error">Reason: {order.delay_reason}</p>}</>:<div className="track-timeline">{currentStages.map((stage,i)=><div key={stage} className={"track-step "+(i<=current?"done":"")}><span className="track-step-dot">{i<current?"✓":i===current?"•":""}</span><div><b>{labels(order.fulfillment)[i]}</b>{i===current&&<small>Current stage</small>}</div></div>)}</div>}
    {order.status==="preparing"&&order.prep_ends_at&&<div className="track-estimate"><span>Estimated preparation time</span><strong>{Math.floor(Math.max(0,Math.ceil((Date.parse(order.prep_ends_at)-now)/1000))/60)}:{String(Math.max(0,Math.ceil((Date.parse(order.prep_ends_at)-now)/1000))%60).padStart(2,"0")}</strong><small>Estimate only — the kitchen will update your order when ready.</small></div>}
    {order.delay_reason&&!cancelled&&<p className="track-muted">Kitchen update: {order.delay_reason}</p>}
   </div>
   <PaymentCustomer key={order.id} reference={reference} phone={normalizedPhone} total={order.total} cancelled={cancelled} completed={!!order.customer_confirmed_at} receipt={order}/>
   {!cancelled&&<CustomerActions id={order.id} status={order.status} fulfillment={order.fulfillment} verifiedPhone={order.contact_phone} customerConfirmed={!!order.customer_confirmed_at} confirmOnly onChange={()=>{void findOrder();}} onReorder={()=>window.location.assign("/")}/>}
   <div className="track-details-grid"><article className="track-detail-card"><h3>Order summary</h3>{(order.items||[]).map((item,i)=><div className="track-item" key={i}><div><b>{item.qty} × {item.name||"Menu item"}</b></div><strong>{money(item.qty*item.price)}</strong></div>)}<div className="track-total"><span>Food subtotal</span><b>{money(order.subtotal)}</b></div>{order.fulfillment==="delivery"&&<div className="track-total"><span>Delivery fee</span><b>{order.delivery_fee==null?"To be confirmed":money(order.delivery_fee)}</b></div>}{order.total!=null&&<div className="track-grand"><span>Total</span><b>{money(order.total)}</b></div>}</article>
   <article className="track-detail-card"><h3>Customer & delivery</h3><p><small>Customer</small><b>{order.customer_name}</b></p><p><small>Phone</small><b>{order.contact_phone}</b></p><p><small>Order method</small><b>{order.fulfillment==="delivery"?"Delivery":"Pickup"}</b></p>{order.address&&<p><small>Delivery location</small><b>{order.address}</b></p>}{order.rider_name&&<p><small>Rider</small><b>{order.rider_name}</b>{order.rider_phone&&<a href={"tel:"+order.rider_phone}>Call rider: {order.rider_phone}</a>}</p>}</article></div>
   {order.token&&<div className="track-token"><span>{order.fulfillment==="delivery"?"DELIVERY CODE":"PICKUP CODE"}</span><strong>{order.token}</strong><small>Show this code to staff when collecting your order.</small></div>}

   <p className="track-refresh">This page checks for updates automatically every 15 seconds.</p>
  </section>}
 </main>;
}