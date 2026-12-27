"use client";
import {useState,useEffect} from "react";
import {QRCodeSVG} from "qrcode.react";
const items=[
{id:1,name:"Chicken Burger & Fries",cat:"Burgers",price:22000,desc:"Crispy chicken, fresh slaw and golden fries.",img:"photo-1568901346375-23c9450c58cd"},
{id:2,name:"Grilled Chicken & Chips",cat:"Grill",price:28000,desc:"Chargrilled chicken with crispy chips.",img:"photo-1532550907401-a500c9a57430"},
{id:3,name:"Pepperoni Pizza",cat:"Pizza",price:35000,desc:"Mozzarella, tomato and pepperoni.",img:"photo-1628840042765-356cda07504e"},
{id:4,name:"Matooke & Beef",cat:"Local",price:18000,desc:"Steamed matooke with rich beef stew.",img:"photo-1547592180-85f173990554"},
{id:5,name:"Passion Fruit Juice",cat:"Drinks",price:5000,desc:"Freshly blended tropical juice.",img:"photo-1544145945-f90425340c7e"}
];
const cats=["All","Burgers","Grill","Pizza","Local","Drinks"];
const money=(n:number)=>"UGX "+n.toLocaleString("en-UG");
export default function Home(){
 const [name,setName]=useState(""),[phone,setPhone]=useState(""),[receipt,setReceipt]=useState<{id:string,token:string,mode:string}|null>(null);
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 const [cat,setCat]=useState("All"),[qty,setQty]=useState<Record<number,number>>({}),[cart,setCart]=useState(false),[notes,setNotes]=useState(""),[mode,setMode]=useState("Pickup"),[zone,setZone]=useState(""),[qr,setQr]=useState(false),[url,setUrl]=useState("");
 useEffect(()=>setUrl(window.location.origin),[]);
 const chosen=items.filter(i=>(qty[i.id]||0)>0), count=chosen.reduce((s,i)=>s+qty[i.id],0), total=chosen.reduce((s,i)=>s+qty[i.id]*i.price,0);
 const change=(id:number,n:number)=>setQty(old=>({...old,[id]:Math.max(0,Math.min(99,(old[id]||0)+n))}));
 const message="Hello Ember Kitchen! I'd like to order:\n"+chosen.map(i=>qty[i.id]+" × "+i.name+" — "+money(qty[i.id]*i.price)).join("\n")+"\n\nSubtotal: "+money(total)+"\nMethod: "+mode+(mode==="Delivery"?"\nArea: "+zone+"\nDelivery fee to be confirmed.":"")+"\nNotes: "+(notes||"None");
 return <><header><div className="brand"><span className="mark">E</span><div>EMBER <small>KITCHEN</small></div></div><button className="outline" onClick={()=>setQr(true)}>QR code</button></header>
 <main><section className="hero"><div className="heroText"><span className="eyebrow">KAMPALA · FRESH FROM THE KITCHEN</span><h1>Good food.<br/>One tap away.</h1><p>Explore our menu and build your order.</p></div></section>
 <section className="menu"><div className="heading"><div><span className="eyebrow">FRESHLY MADE</span><h2>Our menu</h2></div></div>
 <nav>{cats.map(c=><button key={c} className={cat===c?"active":""} onClick={()=>setCat(c)}>{c}</button>)}</nav>
 <div className="items">{items.filter(i=>cat==="All"||i.cat===cat).map(i=><article key={i.id}><img src={"https://images.unsplash.com/"+i.img+"?auto=format&fit=crop&w=900&q=85"} alt={i.name}/><div className="info"><span className="eyebrow">{i.cat}</span><h3>{i.name}</h3><p>{i.desc}</p><div className="price"><strong>{money(i.price)}</strong><button aria-label={"Add "+i.name} onClick={()=>change(i.id,1)}>+ Add</button></div></div></article>)}</div></section></main>
 {count>0&&!cart&&<button className="basket" onClick={()=>setCart(true)}><span>Basket · {count}</span><strong>{money(total)} →</strong></button>}
 {cart&&<div className="overlay" onClick={()=>setCart(false)}><section className="sheet" onClick={e=>e.stopPropagation()}><div className="heading"><h2>Your basket</h2><button className="outline" onClick={()=>setCart(false)}>Close</button></div>
 {chosen.map(i=><div className="line" key={i.id}><div><b>{i.name}</b><small>{money(i.price*qty[i.id])}</small></div><div className="step"><button onClick={()=>change(i.id,-1)}>−</button>{qty[i.id]}<button onClick={()=>change(i.id,1)}>+</button></div></div>)}
 <label>Order type</label><div className="choices">{["Pickup","Delivery"].map(m=><button key={m} className={mode===m?"active":""} onClick={()=>setMode(m)}>{m}</button>)}</div>
 {mode==="Delivery"&&<><label htmlFor="zone">Delivery area</label><input id="zone" value={zone} onChange={e=>setZone(e.target.value)} placeholder="e.g. Ntinda"/><small>Delivery fee confirmed by the restaurant.</small></>}
 <label htmlFor="notes">Special instructions</label><textarea id="notes" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="e.g. No onions" maxLength={500}/>
 <div className="line"><b>Subtotal</b><strong>{money(total)}</strong></div>
 <form onSubmit={async e=>{e.preventDefault();if(!count||busy)return;setBusy(true);setError("");try{const res=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,phone,mode:mode.toLowerCase(),address:zone,notes,items:chosen.map(i=>({id:i.id,qty:qty[i.id]}))})});const data=await res.json();if(!res.ok)throw new Error(data.error||"Order failed");setReceipt({id:data.id,token:data.token||"",mode});setCart(false);setQty({});setNotes("");}catch(err){setError(err instanceof Error?err.message:"Please try again");}finally{setBusy(false);}}}><label>Customer name</label><input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" maxLength={80}/><label>Phone number</label><input required type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Contact number" maxLength={25}/><button className="send" disabled={busy||!count||(mode==="Delivery"&&!zone.trim())}>{busy?"Submitting…":"Place order →"}</button></form><small>{error||"Your order will be sent to the kitchen."}</small></section></div>}
 {receipt&&<div className="overlay"><section className="sheet"><h2>Order received</h2><p>Reference: {receipt.id}</p><p>Method: {receipt.mode}</p>{receipt.token&&<p>Pickup token: <strong>{receipt.token}</strong></p>}<p>Your order has been submitted. Keep your reference for collection or tracking.</p><button className="send" onClick={()=>setReceipt(null)}>Back to menu</button></section></div>}
 {qr&&<div className="overlay" onClick={()=>setQr(false)}><section className="sheet qr" onClick={e=>e.stopPropagation()}><div className="heading"><h2>Menu QR code</h2><button className="outline" onClick={()=>setQr(false)}>Close</button></div>{url&&<QRCodeSVG value={url} size={220}/>}<p>Scan to open this menu.</p><button className="outline" onClick={()=>window.print()}>Print QR</button></section></div>}
 </>;
}