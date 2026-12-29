"use client";
import {useEffect,useState} from "react";
type Claim={order_id:string;method:string;status:string;amount:number;transaction_id:string|null;sender_phone:string|null;verified_at:string|null};
type Order={id:string;customer_name:string;customer_confirmed_at?:string|null;status:string;created_at:string};
export default function KitchenPayments({token,orders}:{token:string;orders:Order[]}){
 const [claims,C]=useState<Claim[]>([]),[error,E]=useState(""),[busy,B]=useState("");
 async function call(action:string,extra:object={}){const r=await fetch("/api/kitchen",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({action,...extra}),cache:"no-store"});const d=await r.json();if(!r.ok)throw Error(d.error||"Payment request failed");return d.data;}
 async function refresh(){try{const d=await call("payment_list");if(Array.isArray(d))C(d);E("");}catch(e){E(e instanceof Error?e.message:"Could not load payments");}}
 useEffect(()=>{void refresh();const t=setInterval(()=>void refresh(),5000);return()=>clearInterval(t);},[token]);
 async function review(id:string){B(id);try{const ok=await call("payment_review",{id,approve:true});if(!ok)throw Error("Payment already reviewed or unavailable");await refresh();}catch(e){E(e instanceof Error?e.message:"Review failed");}finally{B("");}}
 const waiting=claims.filter(p=>p.status==="pending"||p.status==="cash_due").sort((a,b)=>{
  const oa=orders.find(o=>o.id===a.order_id),ob=orders.find(o=>o.id===b.order_id);
  return (Date.parse(oa?.created_at||"")||0)-(Date.parse(ob?.created_at||"")||0)||a.order_id.localeCompare(b.order_id);
 });
 const other=claims.filter(p=>p.status!=="pending"&&p.status!=="cash_due");

 const renderClaim=(p:Claim)=>{const o=orders.find(o=>o.id===p.order_id);if(!o||o.customer_confirmed_at||o.status==="cancelled")return null;return <article className="kitchen-card" key={p.order_id}>
 <h4>{o.customer_name} · EMB-{p.order_id.replace(/-/g,"").slice(-8).toUpperCase()}</h4>
 <p><b>Status:</b> {p.status==="verified"?"Paid — verified":p.status==="cash_due"?"Cash due at handover":p.status==="rejected"?"Claim rejected":"Awaiting verification"}</p>
 <p><b>Method:</b> {p.method==="mtn"?"MTN MoMo":p.method==="airtel"?"Airtel Money":"Cash"}</p>
 <p><b>Amount:</b> UGX {p.amount.toLocaleString("en-UG")}</p>
 {p.transaction_id&&<p><b>Transaction ID:</b> {p.transaction_id}</p>}{p.sender_phone&&<p><b>Sender:</b> {p.sender_phone}</p>}
 {p.verified_at&&<p>Verified: {new Date(p.verified_at).toLocaleString()}</p>}
 {(p.status==="pending"||p.status==="cash_due")&&<div className="order-controls"><button disabled={!!busy} onClick={()=>review(p.order_id)}>{p.method==="cash"?"Confirm cash received":"Confirm payment received"}</button><p>If details do not match, leave pending and contact the customer.</p></div>}
 </article>;};
 return <section className="kitchen-settings"><h3>Payment verification · {waiting.length} waiting</h3><p>Match the transaction, sender and amount in the merchant account before confirming.</p>{error&&<p role="alert">{error}</p>}{!waiting.length&&<p>No payments awaiting verification.</p>}<div className="kitchen-grid">{waiting.map(renderClaim)}</div>{other.length>0&&<details className="kitchen-disclosure"><summary>Reviewed payments ({other.length})</summary><div className="kitchen-grid">{other.map(renderClaim)}</div></details>}</section>;
}
