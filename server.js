/**
 * Ember & Grain — Cafe Backend Server
 * Run: node server.js  (or: npm install express cors && node server.js)
 * API runs on http://localhost:3001
 */

const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ─── In-memory store ────────────────────────────────────────────────
let menuItems = [
  { id: 1, name: "Morning Ritual",  category: "Coffee", price: 5.50, description: "Double espresso with oat milk foam, toasted hazelnut, and a hint of cardamom.",         tags: ["Hot","Bestseller"], emoji: "☕", color: "#C8956C", available: true },
  { id: 2, name: "Cloud Matcha",    category: "Tea",    price: 6.00, description: "Ceremonial grade matcha, steamed almond milk, and vanilla bean cold foam.",              tags: ["Hot","Vegan"],      emoji: "🍵", color: "#7A9E7E", available: true },
  { id: 3, name: "Solstice Toast",  category: "Food",   price: 9.50, description: "Sourdough with cultured butter, roasted tomato confit, whipped ricotta, and microgreens.",tags: ["Vegetarian"],      emoji: "🍞", color: "#D4956A", available: true },
  { id: 4, name: "Dusk Cold Brew",  category: "Coffee", price: 6.50, description: "18-hour cold brew over obsidian ice, brown sugar syrup, and salted cream top.",          tags: ["Cold","Seasonal"],  emoji: "🧊", color: "#4A6B8A", available: true },
  { id: 5, name: "Ember Tart",      category: "Pastry", price: 7.00, description: "Burnt Basque cheesecake in an almond shell, drizzled with dark amber honey.",            tags: ["Vegetarian","Sweet"],emoji: "🫐", color: "#9B6B9B", available: true },
];

let orders = [];
let nextItemId = 6;
let nextOrderId = 1;

// ─── MENU ROUTES ────────────────────────────────────────────────────

// GET /api/menu — all available items (public)
app.get("/api/menu", (req, res) => {
  res.json(menuItems.filter(i => i.available));
});

// GET /api/admin/menu — all items including unavailable (admin)
app.get("/api/admin/menu", (req, res) => {
  res.json(menuItems);
});

// POST /api/admin/menu — add new item
app.post("/api/admin/menu", (req, res) => {
  const { name, category, price, description, tags, emoji, color } = req.body;
  if (!name || !category || !price) {
    return res.status(400).json({ error: "name, category, and price are required" });
  }
  const item = {
    id: nextItemId++,
    name, category,
    price: parseFloat(price),
    description: description || "",
    tags: tags || [],
    emoji: emoji || "🍽️",
    color: color || "#C8956C",
    available: true,
  };
  menuItems.push(item);
  res.status(201).json(item);
});

// PUT /api/admin/menu/:id — update item
app.put("/api/admin/menu/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const idx = menuItems.findIndex(i => i.id === id);
  if (idx === -1) return res.status(404).json({ error: "Item not found" });
  menuItems[idx] = { ...menuItems[idx], ...req.body, id };
  res.json(menuItems[idx]);
});

// DELETE /api/admin/menu/:id — delete item
app.delete("/api/admin/menu/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const idx = menuItems.findIndex(i => i.id === id);
  if (idx === -1) return res.status(404).json({ error: "Item not found" });
  menuItems.splice(idx, 1);
  res.json({ success: true });
});

// ─── ORDER ROUTES ────────────────────────────────────────────────────

// POST /api/orders — place order (from customer menu)
app.post("/api/orders", (req, res) => {
  const { items, total } = req.body;
  if (!items || items.length === 0) {
    return res.status(400).json({ error: "Order must have at least one item" });
  }
  const order = {
    id: nextOrderId++,
    items,
    total: parseFloat(total),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  orders.push(order);
  res.status(201).json(order);
});

// GET /api/admin/orders — all orders (admin)
app.get("/api/admin/orders", (req, res) => {
  res.json([...orders].reverse());
});

// PUT /api/admin/orders/:id — update order status
app.put("/api/admin/orders/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const idx = orders.findIndex(o => o.id === id);
  if (idx === -1) return res.status(404).json({ error: "Order not found" });
  orders[idx] = { ...orders[idx], ...req.body, id };
  res.json(orders[idx]);
});

// GET /api/admin/stats — dashboard stats
app.get("/api/admin/stats", (req, res) => {
  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const pending = orders.filter(o => o.status === "pending").length;
  const completed = orders.filter(o => o.status === "completed").length;
  res.json({
    totalOrders: orders.length,
    totalRevenue: totalRevenue.toFixed(2),
    pendingOrders: pending,
    completedOrders: completed,
    menuItems: menuItems.length,
  });
});

// ─── Start ────────────────────────────────────────────────────────────
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`\n☕  Ember & Grain server running at http://localhost:${PORT}\n`);
  console.log("  GET  /api/menu              — public menu");
  console.log("  POST /api/orders            — place an order");
  console.log("  GET  /api/admin/menu        — all menu items");
  console.log("  POST /api/admin/menu        — add menu item");
  console.log("  PUT  /api/admin/menu/:id    — update menu item");
  console.log("  DEL  /api/admin/menu/:id    — delete menu item");
  console.log("  GET  /api/admin/orders      — all orders");
  console.log("  PUT  /api/admin/orders/:id  — update order status");
  console.log("  GET  /api/admin/stats       — dashboard stats\n");
});
