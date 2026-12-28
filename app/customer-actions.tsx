"use client";
import {useState} from "react";
export default function CustomerActions({id,status,onChange,onReorder,fulfillment,verifiedPhone,confirmOnly,customerConfirmed}:{id:string,status:string,onChange:()=>void,onReorder:(items:{id:number,qty:number}[],notes:string)=>void,fulfillment?:string,verifiedPhone?:string,confirmOnly?:boolean,customerConfirmed?:boolean}){
 const [phone,P]=useState(""),[message,M]=useState(""),[busy,B]=useState(false),[confirm,C]=useState(false);
 async function act(action:string,rating?:number){
 let p=(verifiedPhone||phone).replace(/[ ()-]/g,"");if(p.startsWith("0"))p="+256"+p.slice(1);else if(p.startsWith("256"))p="+"+p;
 if(!p){M("Enter the phone number used for this order.");return;}
 B(true);M("");
 try{const res=await fetch("/api/orders/customer",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,phone:p,action,rating})});const d=await res.json();if(!res.ok)throw Error(d.error||"Action failed");
 if(action==="confirm_received"){M("Order received. Please rate your order.");onChange();}
 else if(action==="reorder"){onReorder(d.items,d.notes||"");M("Basket updated. Review before placing a new order.");}
 else if(action==="cancel"){C(false);M("Order cancelled.");onChange();}
 else {M("Thank you for your rating! Receipt closed.");window.setTimeout(()=>window.location.assign("/"),1500);}
 }catch(e){M(e instanceof Error?e.message:"Action failed");}finally{B(false);}
 }
 return <section className="order-controls"><h3>Order actions</h3>{!verifiedPhone&&<label>Phone used for this order<input type="tel" value={phone} onChange={e=>P(e.target.value)} placeholder="07XXXXXXXX"/></label>}
 {!customerConfirmed&&(confirmOnly||status==="ready"&&fulfillment==="pickup"||status==="dispatched"&&fulfillment==="delivery"||status==="collected"&&fulfillment==="pickup"||status==="delivered"&&fulfillment==="delivery")&&<button disabled={busy||customerConfirmed||!(status==="ready"&&fulfillment==="pickup"||status==="dispatched"&&fulfillment==="delivery"||status==="collected"&&fulfillment==="pickup"||status==="delivered"&&fulfillment==="delivery")} onClick={()=>act("confirm_received")}>{customerConfirmed?"Receipt confirmed":"Confirm I received my order"}</button>}
 {confirmOnly&&!customerConfirmed&&!(status==="ready"&&fulfillment==="pickup"||status==="dispatched"&&fulfillment==="delivery"||status==="collected"&&fulfillment==="pickup"||status==="delivered"&&fulfillment==="delivery")&&<p>Available when your order is ready for pickup or on the way.</p>}
 {status==="pending"&&<>{confirm?<><p>Cancel this order?</p><button disabled={busy} onClick={()=>act("cancel")}>Confirm cancellation</button><button onClick={()=>C(false)}>Keep order</button></>:<button disabled={busy} onClick={()=>C(true)}>Cancel order</button>}</>}
 {!confirmOnly&&<button disabled={busy} onClick={()=>act("reorder")}>Reorder</button>}
 {["collected","delivered"].includes(status)&&<><p>Rate your order</p><div className="choices">{[1,2,3,4,5].map(n=><button key={n} disabled={busy} aria-label={n+" stars"} onClick={()=>act("rate",n)}>{n} ★</button>)}</div></>}
 {message&&<p role="status">{message}</p>}</section>;
}