"use client";

import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, Menu, Plus, Search, ShoppingBag, X } from "lucide-react";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number | null;
  note: string;
  image: string;
};

const products: Product[] = [
  { id: 1, name: "Dress 01", category: "Dresses", price: null, note: "Available at Amara.", image: "/images/Dress1%20.jpg" },
  { id: 2, name: "Dress 02", category: "Dresses", price: null, note: "Available at Amara.", image: "/images/Dress%202.jpg" },
  { id: 3, name: "Dress 03", category: "Dresses", price: null, note: "Available at Amara.", image: "/images/Dress%203.jpg" },
  { id: 4, name: "Dress 04", category: "Dresses", price: null, note: "Available at Amara.", image: "/images/Dress%204.jpg" },
  { id: 5, name: "Dress 05", category: "Dresses", price: null, note: "Available at Amara.", image: "/images/Dress%205.jpg" },
  { id: 6, name: "Dress 06", category: "Dresses", price: null, note: "Available at Amara.", image: "/images/Dress%206.jpg" },
  { id: 7, name: "Handbag 01", category: "Bags", price: null, note: "Available at Amara.", image: "/images/Hand%20bag%201.jpg" },
  { id: 8, name: "Handbag 02", category: "Bags", price: null, note: "Available at Amara.", image: "/images/Handbag%202.jpg" },
  { id: 9, name: "Handbag 03", category: "Bags", price: null, note: "Available at Amara.", image: "/images/Handbag%203.jpg" },
  { id: 10, name: "Handbag 04", category: "Bags", price: null, note: "Available at Amara.", image: "/images/Handbag4.jpg" },
  { id: 11, name: "Handbag 05", category: "Bags", price: null, note: "Available at Amara.", image: "/images/Handbag%205.jpg" },
  { id: 12, name: "Watch 01", category: "Watches", price: null, note: "Available at Amara.", image: "/images/Watch1.jpg" },
  { id: 13, name: "Watch 02", category: "Watches", price: null, note: "Available at Amara.", image: "/images/Watch%202.jpg" },
  { id: 14, name: "Watch 03", category: "Watches", price: null, note: "Available at Amara.", image: "/images/Watch%203.jpg" },
  { id: 15, name: "Watch 04", category: "Watches", price: null, note: "Available at Amara.", image: "/images/Watch%205.jpg" },
  { id: 16, name: "Watch 05", category: "Watches", price: null, note: "Available at Amara.", image: "/images/Watch%206.jpg" },
  { id: 17, name: "Watch 06", category: "Watches", price: null, note: "Available at Amara.", image: "/images/Watch%207.jpg" }
];

const categories = ["All pieces", "Dresses", "Bags", "Watches"];
const money = (amount: number | null) => amount === null ? "Ask for price" : "UGX " + amount.toLocaleString("en-UG");

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("All pieces");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [bag, setBag] = useState<number[]>([]);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const categoryMatch = activeCategory === "All pieces" || product.category === activeCategory;
    const queryMatch = (product.name + " " + product.category).toLowerCase().includes(query.toLowerCase());
    return categoryMatch && queryMatch;
  }), [activeCategory, query]);

  const bagItems = bag.map((id) => products.find((product) => product.id === id)).filter(Boolean) as Product[];
  const total = bagItems.reduce((sum, item) => sum + (item.price ?? 0), 0);

  function addToBag(id: number) {
    setBag((current) => [...current, id]);
  }

  function checkout() {
    const lines = bagItems.map((item) => `• ${item.name} — please confirm price`).join("%0A");
    const message = encodeURIComponent(`Hello Amara Fashion House, I'd like to enquire about:%0A${lines}%0A%0APlease confirm prices, availability and delivery.`);
    window.open(`https://wa.me/256700000000?text=${message}`, "_blank", "noopener,noreferrer");
  }

  return (
    <main>
      <div className="topline">NTINDA, KAMPALA</div>
      <header className="header">
        <a className="wordmark" href="#" aria-label="Amara Fashion House home">amara<span>.</span></a>
        <nav className={mobileMenu ? "nav nav-open" : "nav"}>
          <a href="#collection" onClick={() => setMobileMenu(false)}>Collection</a>
          <a href="#story" onClick={() => setMobileMenu(false)}>About</a>
          <a href="#visit" onClick={() => setMobileMenu(false)}>Visit us</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button search-toggle" aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}><Search size={18} strokeWidth={1.6} /></button>
          <button className="bag-button" onClick={() => setBagOpen(true)}><ShoppingBag size={17} strokeWidth={1.6} /><span>Bag</span><i>{bag.length}</i></button>
          <button className="icon-button menu-toggle" aria-label="Open menu" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </header>

      {searchOpen && <div className="search-panel"><Search size={17} /><input autoFocus placeholder="Search the collection" value={query} onChange={(event) => { setQuery(event.target.value); setActiveCategory("All pieces"); }} /><button onClick={() => { setQuery(""); setSearchOpen(false); }} aria-label="Close search"><X size={17} /></button></div>}

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">AMARA / 01</p>
          <h1>Everyday,<br /><em>elevated.</em></h1>
          
          <a className="text-link" href="#collection">Shop the collection <ArrowDownRight size={17} strokeWidth={1.5} /></a>
          <div className="hero-foot"><span>01 / 01</span><span>AMARA</span></div>
        </div>
        <div className="hero-visual">
          <div className="hero-art hero-photo">
            <img src="/images/Hero.jpg" alt="Amara Fashion House collection" />
            <span className="art-index">A—01</span>
            <span className="art-caption">THE AMARA EDIT</span>
          </div>
          <div className="hero-visual-note"><span>NTINDA</span><ArrowUpRight size={16} /></div>
        </div>
      </section>

      <section className="collection section" id="collection">
        <div className="section-heading">
          <div><p className="eyebrow">AMARA / 02</p><h2>The <em>collection.</em></h2></div>
        </div>
        <div className="filters">
          <div className="filter-list">{categories.map((category) => <button key={category} className={activeCategory === category ? "filter active" : "filter"} onClick={() => setActiveCategory(category)}>{category}</button>)}</div>
          <span className="result-count">{visibleProducts.length.toString().padStart(2, "0")} PIECES</span>
        </div>
        <div className="product-grid">
          {visibleProducts.map((product, index) => (
            <article className="product-card" key={product.id}>
              <div className={`product-image product-tone-${index % 4}`}>
                <img src={product.image} alt={product.name} loading="lazy" />
                <span className="image-label">AMARA / {String(product.id).padStart(2, "0")}</span>
                <button className="quick-add" onClick={() => addToBag(product.id)} aria-label={`Add ${product.name} to bag`}><Plus size={18} strokeWidth={1.5} /></button>
              </div>
              <div className="product-meta"><div><h3>{product.name}</h3></div><span className="price">{money(product.price)}</span></div>
            </article>
          ))}
          {visibleProducts.length === 0 && <div className="empty-state">No pieces found. Try another search.</div>}
        </div>
        <div className="collection-end"><span>AMARA / NTINDA</span><a href="https://wa.me/256700000000" target="_blank" rel="noreferrer">Enquire <ArrowUpRight size={15} /></a></div>
      </section>

      <footer id="visit">
        <div className="footer-main"><div><a className="wordmark footer-logo" href="#">amara<span>.</span></a></div><div className="footer-links"><div><span className="eyebrow">FIND US</span><p>Ntinda, Kampala<br />Uganda</p></div><div><span className="eyebrow">SAY HELLO</span><a href="https://wa.me/256700000000" target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={13} /></a><a href="https://instagram.com/" target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={13} /></a></div></div></div>
        <div className="footer-bottom"><span>© 2026 AMARA FASHION HOUSE</span><span>MADE WITH INTENTION.</span><a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>BACK TO TOP ↑</a></div>
      </footer>

      {bagOpen && <div className="overlay" onClick={() => setBagOpen(false)}><aside className="bag-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-head"><div><p className="eyebrow">YOUR SELECTION</p><h2>Your bag <span>({bag.length})</span></h2></div><button className="icon-button" onClick={() => setBagOpen(false)} aria-label="Close bag"><X /></button></div>
        {bagItems.length === 0 ? <div className="bag-empty"><ShoppingBag size={28} strokeWidth={1.2} /><p>Your bag is empty.</p><button className="text-link" onClick={() => setBagOpen(false)}>Explore the collection <ArrowRight size={15} /></button></div> : <><div className="bag-lines">{bagItems.map((item, index) => <div className="bag-line" key={`${item.id}-${index}`}><div><h3>{item.name}</h3><span>{money(item.price)}</span></div><button onClick={() => setBag((current) => { const next = [...current]; next.splice(index, 1); return next; })}>Remove</button></div>)}</div><div className="bag-total"><span>Price</span><strong>Confirmed on WhatsApp</strong></div><button className="checkout-button" onClick={checkout}>Continue on WhatsApp <ArrowUpRight size={17} /></button></>}
      </aside></div>}
    </main>
  );
}
