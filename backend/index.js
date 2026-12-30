import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import express from "express";
import cors from "cors";
import db from "./db.js";

const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);
app.use(express.json());

const PORT = 5001;

const hashPassword = (password) => {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
};

const checkPassword = (password, storedHash) => {
  const [salt, hash] = storedHash.split(":");
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, "hex"));
};

app.get("/status", (req, res) => {
  res.send("Server is running");
});

app.post("/signup", async (req, res) => {
  const { name, email, password, location } = req.body;
  if (!name || !email || !password || !location) {
    return res.status(400).json({ error: "Name, email, password and location are required" });
  }

  const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
  if (existing.length > 0) {
    return res.status(409).json({ error: "This email is already registered" });
  }

  const [result] = await db.query(
    "INSERT INTO users (name, email, password_hash, location) VALUES (?, ?, ?, ?)",
    [name, email, hashPassword(String(password)), location],
  );
  res.status(201).json({ id: result.insertId, name, email, location });
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const [[user]] = await db.query("SELECT * FROM users WHERE email = ?", [String(email)]);
  if (!user || !checkPassword(String(password), user.password_hash)) {
    return res.status(401).json({ error: "Wrong email or password" });
  }
  res.json({ id: user.id, name: user.name, email: user.email, location: user.location });
});

app.get("/products", async (req, res) => {
  const [products] = await db.query("SELECT * FROM products ORDER BY id");
  res.json(products);
});

app.post("/orders", async (req, res) => {
  const { userId, items } = req.body;
  const validItems =
    Array.isArray(items) &&
    items.length > 0 &&
    items.every((item) => Number.isInteger(item?.productId) && Number.isInteger(item.quantity) && item.quantity > 0);
  if (!Number.isInteger(userId) || !validItems) {
    return res.status(400).json({ error: "A user and at least one valid item are required" });
  }

  const [[user]] = await db.query("SELECT id FROM users WHERE id = ?", [userId]);
  if (!user) {
    return res.status(400).json({ error: "User not found, please log in again" });
  }

  const [products] = await db.query("SELECT id, price FROM products WHERE id IN (?)", [
    items.map((item) => item.productId),
  ]);
  const prices = new Map(products.map((product) => [product.id, product.price]));
  if (items.some((item) => !prices.has(item.productId))) {
    return res.status(400).json({ error: "Product not found" });
  }

  const total = items.reduce((sum, item) => sum + prices.get(item.productId) * item.quantity, 0);

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [order] = await connection.query("INSERT INTO orders (user_id, total) VALUES (?, ?)", [userId, total]);
    await connection.query("INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ?", [
      items.map((item) => [order.insertId, item.productId, item.quantity, prices.get(item.productId)]),
    ]);
    await connection.commit();
    res.status(201).json({ id: order.insertId, total });
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
});

app.get("/orders", async (req, res) => {
  const userId = Number(req.query.userId);
  if (!Number.isInteger(userId)) {
    return res.status(400).json({ error: "userId is required" });
  }

  const [orders] = await db.query(
    "SELECT id, status, total, created_at FROM orders WHERE user_id = ? ORDER BY id DESC",
    [userId],
  );
  const [items] = await db.query(
    `SELECT order_items.id, order_items.order_id, order_items.quantity, order_items.unit_price, products.name
     FROM order_items
     JOIN orders ON orders.id = order_items.order_id
     JOIN products ON products.id = order_items.product_id
     WHERE orders.user_id = ?`,
    [userId],
  );
  res.json(orders.map((order) => ({ ...order, items: items.filter((item) => item.order_id === order.id) })));
});

app.post("/addMessages", async (req, res) => {
  const { name, email, messages } = req.body;
  if (!name || !email || !messages) {
    return res.status(400).json({ error: "Name, email, and messages are required" });
  }

  await db.query("INSERT INTO messages (name, email, messages) VALUES (?, ?, ?)", [name, email, messages]);
  res.status(201).json({ message: "Message added successfully" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
