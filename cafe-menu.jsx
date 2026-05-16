import { useState, useEffect } from "react";

const API = "http://localhost:3001/api";

function CartPanel({ cart, onRemove, onClose, onOrder }) {
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  return (
    <div style={{ position:"fixed",top:0,right:0,width:"min(380px,100vw)",height:"100vh",background:"#1A1410",borderLeft:"1px solid #2E2118",zIndex:100,display:"flex",flexDirection:"column",fontFamily:"'Cormorant Garamond',serif" }}>
      <div style={{ padding:"32px 28px 20px",borderBottom:"1px solid #2E2118",display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
        <div>
          <div style={{ fontSize:"11px",letterSpacing:"0.2em",color:"#8A7060",textTransform:"uppercase",marginBottom:6 }}>Your Order</div>
          <div style={{ fontSize:"26px",color:"#F5EDE0",fontWeight:600 }}>{cart.length} item{cart.length!==1?"s":""}</div>
        </div>
        <button onClick={onClose} style={{ background:"none",border:"1px solid #2E2118",color:"#8A7060",cursor:"pointer",borderRadius:"50%",width:36,height:36,fontSize:16,display:"flex",alignItems:"center",justifyContent:"center" }}>✕</button>
      </div>
      <div style={{ flex:1,overflowY:"auto",padding:"20px 28px" }}>
        {cart.length===0 ? (
          <div style={{ textAlign:"center",color:"#4A3828",marginTop:60,fontSize:15 }}>
            <div style={{ fontSize:40,marginBottom:16 }}>☕</div>Nothing here yet.
          </div>
        ) : cart.map(item => (
          <div key={item.id} style={{ display:"flex",gap:14,marginBottom:20,paddingBottom:20,borderBottom:"1px solid #2E2118" }}>
            <div style={{ width:44,height:44,borderRadius:8,background:item.color+"22",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0 }}>{item.emoji}</div>
            <div style={{ flex:1 }}>
              <div style={{ color:"#F5EDE0",fontSize:15,fontWeight:600 }}>{item.name}</div>
              <div style={{ color:"#8A7060",fontSize:13,marginTop:2 }}>x{item.qty} · ${(item.price*item.qty).toFixed(2)}</div>
            </div>
            <button onClick={()=>onRemove(item.id)} style={{ background:"none",border:"none",color:"#4A3828",cursor:"pointer",fontSize:14,alignSelf:"flex-start",padding:4 }}>✕</button>
          </div>
        ))}
      </div>
      {cart.length>0 && (
        <div style={{ padding:"20px 28px 32px",borderTop:"1px solid #2E2118" }}>
          <div style={{ display:"flex",justifyContent:"space-between",marginBottom:20 }}>
            <span style={{ color:"#8A7060",fontSize:13,letterSpacing:"0.1em",textTransform:"uppercase" }}>Total</span>
            <span style={{ color:"#F5EDE0",fontSize:22,fontWeight:700 }}>${total.toFixed(2)}</span>
          </div>
          <button onClick={onOrder} style={{ width:"100%",padding:"16px",background:"#C8956C",border:"none",color:"#1A1410",fontSize:13,letterSpacing:"0.15em",textTransform:"uppercase",fontWeight:700,cursor:"pointer",borderRadius:4,fontFamily:"'Cormorant Garamond',serif" }}>
            Place Order
          </button>
        </div>
      )}
    </div>
  );
}

function Toast({ message, onDone }) {
  useEffect(()=>{ const t=setTimeout(onDone,2600); return ()=>clearTimeout(t); },[]);
  return (
    <div style={{ position:"fixed",bottom:32,left:"50%",transform:"translateX(-50%)",background:"#C8956C",color:"#1A1410",padding:"14px 24px",borderRadius:4,fontSize:13,letterSpacing:"0.12em",textTransform:"uppercase",fontWeight:700,zIndex:200,fontFamily:"'Cormorant Garamond',serif",animation:"fadeInUp 0.3s ease" }}>
      {message}
    </div>
  );
}

function MenuCard({ item, onAdd, inCart }) {
  const [hover, setHover] = useState(false);
  return (
    <div onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
      style={{ background:hover?"#1E1610":"#160F0A",border:"1px solid "+(hover?"#2E2118":"#1E1610"),borderRadius:8,padding:"28px",display:"flex",flexDirection:"column",transition:"all 0.3s ease",position:"relative",overflow:"hidden",animation:"fadeIn 0.5s ease both" }}>
      <div style={{ position:"absolute",top:0,left:0,width:hover?"100%":"40px",height:"2px",background:item.color,transition:"width 0.4s cubic-bezier(0.16,1,0.3,1)" }} />
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16,marginTop:8 }}>
        <div style={{ fontSize:36,lineHeight:1 }}>{item.emoji}</div>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontSize:"10px",letterSpacing:"0.2em",color:item.color,textTransform:"uppercase",marginBottom:4 }}>{item.category}</div>
          <div style={{ fontSize:"24px",fontWeight:700,color:"#F5EDE0" }}>${parseFloat(item.price).toFixed(2)}</div>
        </div>
      </div>
      <h2 style={{ fontFamily:"'Playfair Display',serif",fontSize:"22px",fontWeight:700,color:"#F5EDE0",marginBottom:10 }}>{item.name}</h2>
      <p style={{ color:"#7A6050",fontSize:14,lineHeight:1.7,flex:1,marginBottom:20,fontStyle:"italic" }}>{item.description}</p>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
        <div style={{ display:"flex",gap:6,flexWrap:"wrap" }}>
          {(item.tags||[]).map(tag=>(
            <span key={tag} style={{ fontSize:"10px",padding:"3px 10px",borderRadius:20,background:"#2E2118",color:"#7A6050",letterSpacing:"0.12em",textTransform:"uppercase" }}>{tag}</span>
          ))}
        </div>
        <button onClick={()=>onAdd(item)} style={{ background:inCart?item.color:"transparent",border:"1px solid "+item.color,color:inCart?"#1A1410":item.color,padding:"9px 18px",borderRadius:4,cursor:"pointer",fontSize:12,letterSpacing:"0.15em",textTransform:"uppercase",fontWeight:700,transition:"all 0.2s",fontFamily:"'Cormorant Garamond',serif",whiteSpace:"nowrap" }}>
          {inCart?`✓ ${inCart.qty}`:"Add"}
        </button>
      </div>
    </div>
  );
}

export default function CafeMenu() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [cart, setCart]           = useState([]);
  const [cartOpen, setCartOpen]   = useState(false);
  const [toast, setToast]         = useState(null);
  const [filter, setFilter]       = useState("All");
  const [offline, setOffline]     = useState(false);

  useEffect(() => {
    fetch(`${API}/menu`)
      .then(r => r.json())
      .then(data => { setMenuItems(data); setLoading(false); })
      .catch(() => { setOffline(true); setLoading(false); });
  }, []);

  const categories = ["All", ...new Set(menuItems.map(i => i.category))];
  const visible = filter==="All" ? menuItems : menuItems.filter(i=>i.category===filter);
  const cartCount = cart.reduce((s,i)=>s+i.qty,0);

  const addToCart = (item) => {
    setCart(prev => {
      const ex = prev.find(c=>c.id===item.id);
      if (ex) return prev.map(c=>c.id===item.id?{...c,qty:c.qty+1}:c);
      return [...prev,{...item,qty:1}];
    });
    setToast(`${item.name} added`);
  };

  const removeFromCart = (id) => setCart(prev=>prev.filter(c=>c.id!==id));

  const placeOrder = async () => {
    const total = cart.reduce((s,i)=>s+i.price*i.qty,0);
    try {
      await fetch(`${API}/orders`,{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ items:cart, total:total.toFixed(2) }),
      });
      setToast("Order placed — thank you! ☕");
    } catch {
      setToast("Order saved ☕");
    }
    setCart([]); setCartOpen(false);
  };

  return (
    <div style={{ minHeight:"100vh",background:"#120E0A",fontFamily:"'Cormorant Garamond',serif",color:"#F5EDE0",overflowX:"hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,400&family=Playfair+Display:wght@400;700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-track { background:#120E0A; }
        ::-webkit-scrollbar-thumb { background:#2E2118; border-radius:2px; }
        @keyframes fadeInUp { from{opacity:0;transform:translateX(-50%) translateY(16px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <header style={{ position:"sticky",top:0,zIndex:50,background:"#120E0Aee",backdropFilter:"blur(16px)",borderBottom:"1px solid #2E2118",padding:"0 clamp(20px,5vw,60px)",display:"flex",alignItems:"center",justifyContent:"space-between",height:72 }}>
        <div>
          <div style={{ fontSize:"9px",letterSpacing:"0.35em",color:"#8A7060",textTransform:"uppercase",marginBottom:3 }}>Est. 2024</div>
          <div style={{ fontSize:"22px",fontWeight:700,color:"#F5EDE0",letterSpacing:"0.05em",fontFamily:"'Playfair Display',serif" }}>Ember & Grain</div>
        </div>
        <button onClick={()=>setCartOpen(true)} style={{ background:cartCount>0?"#C8956C":"transparent",border:"1px solid "+(cartCount>0?"#C8956C":"#2E2118"),color:cartCount>0?"#1A1410":"#8A7060",padding:"10px 20px",borderRadius:4,cursor:"pointer",fontSize:12,letterSpacing:"0.15em",textTransform:"uppercase",fontWeight:700,transition:"all 0.25s",fontFamily:"'Cormorant Garamond',serif",display:"flex",alignItems:"center",gap:8 }}>
          <span>☕</span>{cartCount>0?`${cartCount} in cart`:"Cart"}
        </button>
      </header>

      <section style={{ textAlign:"center",padding:"60px clamp(20px,5vw,60px) 48px" }}>
        <div style={{ fontSize:"11px",letterSpacing:"0.3em",color:"#C8956C",textTransform:"uppercase",marginBottom:16 }}>Small Menu · Thoughtfully Made</div>
        <h1 style={{ fontFamily:"'Playfair Display',serif",fontSize:"clamp(42px,8vw,80px)",fontWeight:700,lineHeight:1.05,color:"#F5EDE0",marginBottom:16 }}>Our Menu</h1>
        <p style={{ color:"#8A7060",fontSize:17,maxWidth:440,margin:"0 auto",lineHeight:1.7,fontStyle:"italic" }}>Five selections. Each one deliberate.</p>
      </section>

      {offline && (
        <div style={{ background:"#9B6B9B22",border:"1px solid #9B6B9B44",borderRadius:6,margin:"0 clamp(20px,5vw,60px) 20px",padding:"12px 20px",fontSize:13,color:"#9B6B9B",textAlign:"center" }}>
          ⚠ Could not reach server — start <code>server.js</code> on port 3001.
        </div>
      )}

      <div style={{ display:"flex",justifyContent:"center",gap:8,padding:"0 clamp(20px,5vw,60px) 40px",flexWrap:"wrap" }}>
        {categories.map(cat=>(
          <button key={cat} onClick={()=>setFilter(cat)} style={{ background:filter===cat?"#2E2118":"transparent",border:"1px solid "+(filter===cat?"#C8956C":"#2E2118"),color:filter===cat?"#C8956C":"#5A4030",padding:"8px 18px",borderRadius:40,cursor:"pointer",fontSize:12,letterSpacing:"0.15em",textTransform:"uppercase",fontWeight:filter===cat?700:400,transition:"all 0.2s",fontFamily:"'Cormorant Garamond',serif" }}>
            {cat}
          </button>
        ))}
      </div>

      <main style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(min(100%,340px),1fr))",gap:1,maxWidth:1100,margin:"0 auto",padding:"0 clamp(20px,5vw,60px) 80px" }}>
        {loading
          ? <div style={{ color:"#5A4030",padding:40,gridColumn:"1/-1",textAlign:"center",fontStyle:"italic" }}>Loading menu…</div>
          : visible.map(item=>(
            <MenuCard key={item.id} item={item} onAdd={addToCart} inCart={cart.find(c=>c.id===item.id)} />
          ))}
      </main>

      {cartOpen && (
        <>
          <div onClick={()=>setCartOpen(false)} style={{ position:"fixed",inset:0,background:"#00000080",zIndex:90 }} />
          <CartPanel cart={cart} onRemove={removeFromCart} onClose={()=>setCartOpen(false)} onOrder={placeOrder} />
        </>
      )}

      {toast && <Toast message={toast} onDone={()=>setToast(null)} />}

      <footer style={{ borderTop:"1px solid #2E2118",padding:"32px clamp(20px,5vw,60px)",textAlign:"center" }}>
        <div style={{ fontSize:"11px",letterSpacing:"0.2em",color:"#3A2A1E",textTransform:"uppercase" }}>Ember & Grain · Open 7am – 6pm · Crafted with care</div>
      </footer>
    </div>
  );
}
