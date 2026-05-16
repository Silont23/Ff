import { useState, useEffect, useCallback } from "react";

const API = "http://localhost:3001/api/admin";

// ── tiny helpers ──────────────────────────────────────────────────────
const fmt = (n) => `$${parseFloat(n).toFixed(2)}`;
const statusColor = { pending: "#D4956A", preparing: "#C8956C", completed: "#7A9E7E", cancelled: "#9B6B9B" };
const statusNext  = { pending: "preparing", preparing: "completed" };

function useApi(url, deps = []) {
  const [data, setData]   = useState(null);
  const [loading, setLoading] = useState(true);
  const refetch = useCallback(async () => {
    setLoading(true);
    try { const r = await fetch(url); setData(await r.json()); }
    catch { setData(null); }
    finally { setLoading(false); }
  }, [url]);
  useEffect(() => { refetch(); }, deps);
  return { data, loading, refetch };
}

// ── Stat Card ─────────────────────────────────────────────────────────
function StatCard({ label, value, accent, sub }) {
  return (
    <div style={{ background: "#1A1410", border: "1px solid #2A1E14", borderRadius: 6, padding: "22px 24px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: 0, width: 3, height: "100%", background: accent }} />
      <div style={{ fontSize: 11, letterSpacing: "0.22em", textTransform: "uppercase", color: "#5A4030", marginBottom: 10 }}>{label}</div>
      <div style={{ fontSize: 32, fontWeight: 700, color: "#F5EDE0", fontFamily: "'Playfair Display', serif" }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: "#5A4030", marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────
function Toast({ msg, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2500); return () => clearTimeout(t); }, []);
  return (
    <div style={{
      position: "fixed", bottom: 28, right: 28, background: "#C8956C", color: "#120E0A",
      padding: "12px 22px", borderRadius: 4, fontSize: 12, letterSpacing: "0.14em",
      textTransform: "uppercase", fontWeight: 700, zIndex: 999,
      fontFamily: "'Cormorant Garamond', serif",
      animation: "slideIn 0.3s cubic-bezier(0.16,1,0.3,1)",
    }}>{msg}</div>
  );
}

// ── Item Form Modal ────────────────────────────────────────────────────
const EMPTY = { name: "", category: "Coffee", price: "", description: "", tags: "", emoji: "☕", color: "#C8956C" };
const CATEGORIES = ["Coffee", "Tea", "Food", "Pastry", "Drink"];

function ItemModal({ item, onSave, onClose }) {
  const [form, setForm] = useState(item ? { ...item, tags: (item.tags || []).join(", ") } : EMPTY);
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    if (!form.name || !form.price) return;
    setSaving(true);
    const payload = { ...form, price: parseFloat(form.price), tags: form.tags.split(",").map(t => t.trim()).filter(Boolean) };
    const url  = item ? `${API}/menu/${item.id}` : `${API}/menu`;
    const method = item ? "PUT" : "POST";
    await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setSaving(false);
    onSave();
  };

  const inputStyle = { width: "100%", background: "#120E0A", border: "1px solid #2A1E14", borderRadius: 4, padding: "10px 14px", color: "#F5EDE0", fontSize: 14, outline: "none", fontFamily: "'Cormorant Garamond', serif" };
  const labelStyle = { fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "#5A4030", display: "block", marginBottom: 6 };

  return (
    <div style={{ position: "fixed", inset: 0, background: "#000000bb", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "#1A1410", border: "1px solid #2A1E14", borderRadius: 8, padding: 32, width: "min(500px,100%)", maxHeight: "90vh", overflowY: "auto" }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: "#F5EDE0", marginBottom: 28 }}>
          {item ? "Edit Item" : "New Menu Item"}
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
          <div style={{ gridColumn: "1/-1" }}>
            <label style={labelStyle}>Name</label>
            <input style={inputStyle} value={form.name} onChange={set("name")} placeholder="Item name" />
          </div>
          <div>
            <label style={labelStyle}>Category</label>
            <select style={{ ...inputStyle, cursor: "pointer" }} value={form.category} onChange={set("category")}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Price ($)</label>
            <input style={inputStyle} value={form.price} onChange={set("price")} type="number" step="0.50" placeholder="0.00" />
          </div>
          <div>
            <label style={labelStyle}>Emoji</label>
            <input style={inputStyle} value={form.emoji} onChange={set("emoji")} placeholder="☕" />
          </div>
          <div>
            <label style={labelStyle}>Accent Color</label>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input type="color" value={form.color} onChange={set("color")} style={{ width: 40, height: 40, border: "none", background: "none", cursor: "pointer", borderRadius: 4 }} />
              <input style={{ ...inputStyle, flex: 1 }} value={form.color} onChange={set("color")} />
            </div>
          </div>
          <div style={{ gridColumn: "1/-1" }}>
            <label style={labelStyle}>Description</label>
            <textarea style={{ ...inputStyle, minHeight: 80, resize: "vertical" }} value={form.description} onChange={set("description")} placeholder="Short description…" />
          </div>
          <div style={{ gridColumn: "1/-1" }}>
            <label style={labelStyle}>Tags (comma separated)</label>
            <input style={inputStyle} value={form.tags} onChange={set("tags")} placeholder="Hot, Vegan, Seasonal" />
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={onClose} style={{ padding: "10px 20px", background: "none", border: "1px solid #2A1E14", color: "#5A4030", cursor: "pointer", borderRadius: 4, fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", fontFamily: "'Cormorant Garamond', serif" }}>Cancel</button>
          <button onClick={submit} disabled={saving} style={{ padding: "10px 22px", background: "#C8956C", border: "none", color: "#120E0A", cursor: "pointer", borderRadius: 4, fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 700, fontFamily: "'Cormorant Garamond', serif", opacity: saving ? 0.7 : 1 }}>
            {saving ? "Saving…" : item ? "Update" : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Admin Panel ───────────────────────────────────────────────────
export default function AdminPanel() {
  const [tab, setTab]       = useState("dashboard");
  const [modal, setModal]   = useState(null); // null | "new" | itemObj
  const [toast, setToast]   = useState(null);
  const [connected, setConnected] = useState(null);

  const { data: stats,  refetch: refetchStats  } = useApi(`${API}/stats`,  [tab]);
  const { data: menu,   refetch: refetchMenu   } = useApi(`${API}/menu`,   [tab]);
  const { data: orders, refetch: refetchOrders } = useApi(`${API}/orders`, [tab]);

  // Check server connection
  useEffect(() => {
    fetch(`${API}/stats`).then(() => setConnected(true)).catch(() => setConnected(false));
  }, []);

  const notify = (msg) => setToast(msg);
  const afterSave = () => { setModal(null); refetchMenu(); refetchStats(); notify("Saved!"); };

  const deleteItem = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    await fetch(`${API}/menu/${id}`, { method: "DELETE" });
    refetchMenu(); refetchStats(); notify("Item deleted");
  };

  const toggleAvail = async (item) => {
    await fetch(`${API}/menu/${item.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: !item.available }),
    });
    refetchMenu(); notify(item.available ? "Item hidden" : "Item visible");
  };

  const advanceOrder = async (order) => {
    const next = statusNext[order.status];
    if (!next) return;
    await fetch(`${API}/orders/${order.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    refetchOrders(); refetchStats(); notify(`Order #${order.id} → ${next}`);
  };

  const sideW = 220;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#120E0A", fontFamily: "'Cormorant Garamond', serif", color: "#F5EDE0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600;700&family=Playfair+Display:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #120E0A; }
        ::-webkit-scrollbar-thumb { background: #2A1E14; border-radius: 2px; }
        @keyframes slideIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        input:focus, textarea:focus, select:focus { border-color: #C8956C !important; }
        option { background: #1A1410; }
      `}</style>

      {/* Sidebar */}
      <nav style={{ width: sideW, flexShrink: 0, background: "#160F0A", borderRight: "1px solid #2A1E14", display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh" }}>
        <div style={{ padding: "28px 24px 20px", borderBottom: "1px solid #2A1E14" }}>
          <div style={{ fontSize: 9, letterSpacing: "0.3em", color: "#5A4030", textTransform: "uppercase", marginBottom: 4 }}>Admin</div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: "#F5EDE0" }}>Ember & Grain</div>
        </div>

        <div style={{ padding: "16px 12px", flex: 1 }}>
          {[["dashboard","▦ Dashboard"],["menu","☕ Menu Items"],["orders","📋 Orders"]].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} style={{
              width: "100%", textAlign: "left", padding: "11px 14px", borderRadius: 5, marginBottom: 4,
              background: tab === id ? "#2A1E14" : "none", border: "none",
              color: tab === id ? "#C8956C" : "#5A4030", cursor: "pointer",
              fontSize: 13, letterSpacing: "0.08em", fontFamily: "'Cormorant Garamond', serif",
              transition: "all 0.15s",
            }}>{label}</button>
          ))}
        </div>

        <div style={{ padding: "16px 24px", borderTop: "1px solid #2A1E14" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: connected === null ? "#5A4030" : connected ? "#7A9E7E" : "#9B6B9B", flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: "#5A4030", letterSpacing: "0.12em" }}>
              {connected === null ? "Checking…" : connected ? "Server live" : "Offline"}
            </span>
          </div>
        </div>
      </nav>

      {/* Main */}
      <main style={{ flex: 1, overflowY: "auto", padding: "36px clamp(20px, 4vw, 48px)" }}>

        {/* ── DASHBOARD ── */}
        {tab === "dashboard" && (
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, marginBottom: 6 }}>Dashboard</h1>
            <p style={{ color: "#5A4030", fontSize: 14, marginBottom: 32, fontStyle: "italic" }}>Overview of your café today</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14, marginBottom: 40 }}>
              {stats ? <>
                <StatCard label="Total Orders"    value={stats.totalOrders}    accent="#C8956C" />
                <StatCard label="Revenue"         value={`$${stats.totalRevenue}`} accent="#7A9E7E" />
                <StatCard label="Pending"         value={stats.pendingOrders}  accent="#D4956A" />
                <StatCard label="Completed"       value={stats.completedOrders} accent="#4A6B8A" />
                <StatCard label="Menu Items"      value={stats.menuItems}      accent="#9B6B9B" />
              </> : <div style={{ color: "#5A4030", fontSize: 13 }}>Loading stats…</div>}
            </div>

            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, marginBottom: 16 }}>Recent Orders</h2>
            {orders?.slice(0,5).map(o => (
              <div key={o.id} style={{ background: "#1A1410", border: "1px solid #2A1E14", borderRadius: 6, padding: "16px 20px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <span style={{ color: "#C8956C", fontSize: 13, fontWeight: 700 }}>#{o.id}</span>
                  <span style={{ color: "#5A4030", fontSize: 13, marginLeft: 10 }}>{o.items.length} item{o.items.length !== 1 ? "s" : ""}</span>
                </div>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <span style={{ color: "#F5EDE0", fontWeight: 700 }}>{fmt(o.total)}</span>
                  <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: statusColor[o.status] + "22", color: statusColor[o.status], letterSpacing: "0.12em", textTransform: "uppercase" }}>{o.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── MENU ── */}
        {tab === "menu" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32, flexWrap: "wrap", gap: 12 }}>
              <div>
                <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, marginBottom: 4 }}>Menu Items</h1>
                <p style={{ color: "#5A4030", fontSize: 14, fontStyle: "italic" }}>{menu?.length || 0} items total</p>
              </div>
              <button onClick={() => setModal("new")} style={{ padding: "12px 22px", background: "#C8956C", border: "none", color: "#120E0A", cursor: "pointer", borderRadius: 4, fontSize: 12, letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 700, fontFamily: "'Cormorant Garamond', serif" }}>
                + Add Item
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%,320px),1fr))", gap: 12 }}>
              {menu?.map(item => (
                <div key={item.id} style={{ background: "#1A1410", border: "1px solid " + (item.available ? "#2A1E14" : "#1E1410"), borderRadius: 6, padding: "20px", opacity: item.available ? 1 : 0.55, position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, width: 3, height: "100%", background: item.available ? item.color : "#3A2A1E" }} />
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                    <span style={{ fontSize: 28 }}>{item.emoji}</span>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={() => toggleAvail(item)} title={item.available ? "Hide" : "Show"} style={{ background: "none", border: "1px solid #2A1E14", color: item.available ? "#7A9E7E" : "#5A4030", cursor: "pointer", borderRadius: 4, padding: "5px 10px", fontSize: 11, fontFamily: "'Cormorant Garamond', serif" }}>
                        {item.available ? "Live" : "Hidden"}
                      </button>
                      <button onClick={() => setModal(item)} style={{ background: "none", border: "1px solid #2A1E14", color: "#C8956C", cursor: "pointer", borderRadius: 4, padding: "5px 10px", fontSize: 11, fontFamily: "'Cormorant Garamond', serif" }}>Edit</button>
                      <button onClick={() => deleteItem(item.id)} style={{ background: "none", border: "1px solid #2A1E14", color: "#9B6B9B", cursor: "pointer", borderRadius: 4, padding: "5px 10px", fontSize: 11, fontFamily: "'Cormorant Garamond', serif" }}>Del</button>
                    </div>
                  </div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 17, color: "#F5EDE0", marginBottom: 4 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: "#5A4030", marginBottom: 8 }}>{item.category} · {fmt(item.price)}</div>
                  <div style={{ fontSize: 13, color: "#7A6050", fontStyle: "italic", lineHeight: 1.6 }}>{item.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ORDERS ── */}
        {tab === "orders" && (
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, marginBottom: 6 }}>Orders</h1>
            <p style={{ color: "#5A4030", fontSize: 14, marginBottom: 32, fontStyle: "italic" }}>{orders?.length || 0} orders received</p>

            {orders?.length === 0 && (
              <div style={{ textAlign: "center", color: "#3A2A1E", marginTop: 60, fontSize: 16 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
                No orders yet.
              </div>
            )}

            {orders?.map(order => (
              <div key={order.id} style={{ background: "#1A1410", border: "1px solid #2A1E14", borderRadius: 6, marginBottom: 12, overflow: "hidden" }}>
                <div style={{ padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, borderBottom: "1px solid #2A1E14" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: "#C8956C" }}>#{order.id}</span>
                    <span style={{ fontSize: 12, color: "#5A4030" }}>{new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <span style={{ fontSize: 18, fontWeight: 700, color: "#F5EDE0" }}>{fmt(order.total)}</span>
                    <span style={{ fontSize: 11, padding: "4px 12px", borderRadius: 20, background: statusColor[order.status] + "22", color: statusColor[order.status], letterSpacing: "0.12em", textTransform: "uppercase" }}>{order.status}</span>
                    {statusNext[order.status] && (
                      <button onClick={() => advanceOrder(order)} style={{ padding: "6px 14px", background: "#C8956C", border: "none", color: "#120E0A", cursor: "pointer", borderRadius: 4, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700, fontFamily: "'Cormorant Garamond', serif" }}>
                        → {statusNext[order.status]}
                      </button>
                    )}
                  </div>
                </div>
                <div style={{ padding: "12px 20px", display: "flex", gap: 14, flexWrap: "wrap" }}>
                  {order.items.map((item, i) => (
                    <div key={i} style={{ fontSize: 13, color: "#7A6050" }}>
                      {item.emoji || "🍽️"} {item.name} <span style={{ color: "#4A3828" }}>×{item.qty}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {modal && <ItemModal item={modal === "new" ? null : modal} onSave={afterSave} onClose={() => setModal(null)} />}
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
