"use client";
import {useEffect,useState} from "react";
type Claim={order_id:string;method:string;status:string;amount:number;transaction_id:string|null;sender_phone:string|null;verified_at:string|null};
type Order={id:string;customer_name:string;customer_confirmed_at?:string|null;status:string};
export default function KitchenPayments({token,orders}:{token:string;orders:Order[]}){
 const [claims,C]=useState<Claim[]>([]),[error,E]=useState(""),[busy,B]=useState("");
 async function call(action:string,extra:object={}){const r=await fetch("/api/kitchen",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({action,...extra}),cache:"no-store"});const d=await r.json();if(!r.ok)throw Error(d.error||"Payment request failed");return d.data;}
 async function refresh(){try{const d=await call("payment_list");if(Array.isArray(d))C(d);E("");}catch(e){E(e instanceof Error?e.message:"Could not load payments");}}
 useEffect(()=>{void refresh();const t=setInterval(()=>void refresh(),5000);return()=>clearInterval(t);},[token]);
 async function review(id:string,approve:boolean){B(id);try{const ok=await call("payment_review",{id,approve});if(!ok)throw Error("Payment already reviewed or unavailable");await refresh();}catch(e){E(e instanceof Error?e.message:"Review failed");}finally{B("");}}
 return <section className="kitchen-settings"><h3>Payment verification</h3><p>Check the merchant account for the exact transaction, sender and amount before confirming. A customer claim is not proof of payment.</p>{error&&<p role="alert">{error}</p>}
 {!claims.length&&<p>No payment claims yet.</p>}
 {claims.map(p=>{const o=orders.find(o=>o.id===p.order_id);if(!o||o.customer_confirmed_at||o.status==="cancelled")return null;return <article className="kitchen-card" key={p.order_id}>
 <h4>{o.customer_name} · EMB-{p.order_id.replace(/-/g,"").slice(-8).toUpperCase()}</h4>
 <p><b>Status:</b> {p.status==="verified"?"Paid — verified":p.status==="cash_due"?"Cash due at handover":p.status==="rejected"?"Claim rejected":"Awaiting verification"}</p>
 <p><b>Method:</b> {p.method==="mtn"?"MTN MoMo":p.method==="airtel"?"Airtel Money":"Cash"}</p>
 <p><b>Amount:</b> UGX {p.amount.toLocaleString("en-UG")}</p>
 {p.transaction_id&&<p><b>Transaction ID:</b> {p.transaction_id}</p>}{p.sender_phone&&<p><b>Sender:</b> {p.sender_phone}</p>}
 {p.verified_at&&<p>Verified: {new Date(p.verified_at).toLocaleString()}</p>}
 {(p.status==="pending"||p.status==="cash_due")&&<div className="order-controls"><button disabled={!!busy} onClick={()=>review(p.order_id,true)}>{p.method==="cash"?"Confirm cash received":"Confirm payment received"}</button><button disabled={!!busy} onClick={()=>review(p.order_id,false)}>Reject claim</button></div>}
 </article>;})}</section>;
}
