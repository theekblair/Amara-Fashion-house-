"use client";
import {useEffect,useState} from "react";
type Claim={method:string;status:string;amount:number;transaction_id?:string;sender_phone?:string;order_id?:string};
const money=(n:number)=>"UGX "+n.toLocaleString("en-UG");
export default function PaymentCustomer({reference,phone,total,cancelled,completed,receipt,onVerified,onSubmitted}:{reference:string;phone:string;total:number|null;cancelled:boolean;completed:boolean;receipt?:{customer_name:string;fulfillment:string;items:{name:string;qty:number;price:number}[];subtotal:number;delivery_fee:number|null};onVerified?:(claim:Claim)=>void;onSubmitted?:(claim:Claim)=>void}){
 const [copied,Q]=useState(false);
 const [claim,C]=useState<Claim|null>(null),[loaded,L]=useState(false),[codes,K]=useState({mtn:"",airtel:""}),[method,M]=useState(""),[transaction,T]=useState(""),[sender,S]=useState(""),[amount,A]=useState(""),[error,E]=useState(""),[busy,B]=useState(false);
 async function api(action:string,extra:object={}){const r=await fetch("/api/payments",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,reference,phone,...extra}),cache:"no-store"});const d=await r.json();if(!r.ok)throw Error(d.error||"Payment request failed");return d;}
 useEffect(()=>{let live=true;const refresh=async()=>{try{const d=await api("status");if(live){C(d);L(true);if(d?.status==="verified")onVerified?.(d);}}catch{if(live)L(true);}};void refresh();void api("codes").then(d=>{if(live)K(d);}).catch(()=>{});const t=setInterval(refresh,15000);return()=>{live=false;clearInterval(t);};},[reference,phone]);
 if(cancelled||completed)return null;
 if(!loaded)return <p>Loading payment status…</p>;
 if(claim&&claim.status!=="rejected")return <section className="track-detail-card"><h3>Payment</h3><p><b>{claim.status==="verified"?"Paid — verified":claim.status==="cash_due"?"Cash due at handover":"Awaiting kitchen verification"}</b></p><p>{money(claim.amount)} · {claim.method==="mtn"?"MTN MoMo":claim.method==="airtel"?"Airtel Money":"Cash"}</p>{claim.status==="pending"&&<p>Payment details submitted. The kitchen will check its merchant account before confirming. Keep this page open to see the confirmation and receipt.</p>}{claim.status==="verified"&&receipt&&<div className="receipt-card"><h3>Official receipt · {reference}</h3><p>EMBER KITCHEN · Paid</p><p>Customer: {receipt.customer_name}</p><p>Order type: {receipt.fulfillment}</p>{receipt.items.map((i,n)=><div className="line" key={n}><span>{i.qty} × {i.name}</span><strong>{money(i.qty*i.price)}</strong></div>)}<p>Food subtotal: {money(receipt.subtotal)}</p>{receipt.fulfillment==="delivery"&&<p>Delivery fee: {money(receipt.delivery_fee??0)}</p>}<p><b>Total paid: {money(claim.amount)}</b></p><p>Transaction ID: {claim.transaction_id}</p><p>Sender phone: {claim.sender_phone}</p><button className="outline" onClick={()=>window.print()}>Print receipt</button></div>}</section>;
 return <section className="track-detail-card"><h3>Payment</h3>{claim?.status==="rejected"&&<p>Payment could not be verified. Check your details and resubmit, or contact the kitchen.</p>}
 {total==null?<p>Wait for the kitchen to confirm the delivery fee before paying.</p>:<>
 <p>Amount due: <b>{money(total)}</b></p><form onSubmit={async e=>{e.preventDefault();B(true);E("");try{await api("submit",{method,transaction,sender,amount:method==="cash"?total:Number(amount)});const saved=await api("status");C(saved);if(saved?.status==="pending"||saved?.status==="verified")onSubmitted?.(saved);}catch(e){E(e instanceof Error?e.message:"Unable to submit");}finally{B(false);}}}>
 <h3>Pay with MTN or Airtel Money</h3>
 {(["mtn","airtel"] as const).map(network=><div className="receipt-card" key={network}>
 <h3>{network==="mtn"?"MTN Mobile Money":"Airtel Money"}</h3>
 <ol><li>Dial <strong>{network==="mtn"?"*165*3#":"*185*9#"}</strong> on your phone.</li>
 <li>Enter the restaurant merchant code: <strong>{codes[network]||"Not configured"}</strong>.</li>
 <li>Enter <strong>{money(total)}</strong> and check the merchant name and amount before confirming on your phone.</li>
 <li>After paying, copy or note the transaction ID from the confirmation message.</li><li><strong>Return to this payment page</strong> using your browser or recent apps.</li><li>Select this network below, enter the transaction ID, the phone number used to pay and the amount paid.</li><li>Tap <strong>I have paid – submit for verification</strong>. The kitchen will check your payment.</li></ol>
 <button type="button" className="outline" disabled={!codes[network]} onClick={async()=>{try{await navigator.clipboard.writeText(codes[network]);Q(true);setTimeout(()=>Q(false),2000);}catch{E("Could not copy. Please select the code manually.");}}}>{copied?"Copied":"Copy "+(network==="mtn"?"MTN":"Airtel")+" code"}</button>
 {codes[network]?.startsWith("DEMO-")&&<p>Demo code only — do not send real money.</p>}
 </div>)}
 <h3>Submit your payment details</h3><p>After paying, return here and complete the form below so the kitchen can verify your payment. Never enter your mobile money PIN on this website. Menu options may vary by network.</p>
 <label>Payment method<select required value={method} onChange={e=>{M(e.target.value);Q(false);E("");}}><option value="">Choose payment method</option><option value="mtn">MTN MoMo</option><option value="airtel">Airtel Money</option></select></label>
 {(method==="mtn"||method==="airtel")&&<>
 <label>Transaction ID<input required minLength={4} maxLength={100} value={transaction} onChange={e=>T(e.target.value)}/></label>
 <label>Phone number used to pay<input required type="tel" value={sender} onChange={e=>S(e.target.value)} placeholder="07XXXXXXXX"/></label>
 <label>Amount paid (UGX)<input required type="number" min={1} value={amount} onChange={e=>A(e.target.value)}/></label>
 </>}
 {error&&<p role="alert">{error}</p>}
 <button className="track-submit" disabled={busy||!method||((method==="mtn"||method==="airtel")&&!codes[method as "mtn"|"airtel"])}>{busy?"Submitting…":method==="cash"?"Choose cash":"I have paid – submit for verification"}</button>
 </form></>}</section>;
}
