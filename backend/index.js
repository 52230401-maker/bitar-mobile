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

const isText = (value, maxLength) =>
  typeof value === "string" && value.trim() !== "" && value.length <= maxLength;

const isPhone = (value) => isText(value, 20) && /^\+?[\d ]{6,}$/.test(value);

const isEmail = (value) => isText(value, 100) && /^\S+@\S+\.\S+$/.test(value);

app.get("/status", (req, res) => {
  res.send("Server is running");
});

app.post("/signup", async (req, res) => {
  const { name, email, phone, password, location } = req.body ?? {};
  if (!isText(name, 100) || !isEmail(email) || !isPhone(phone) || !isText(password, 100) || !isText(location, 255)) {
    return res.status(400).json({ error: "A valid name, email, phone number, password and location are required" });
  }

  const [existing] = await db.query("SELECT user_id FROM user WHERE email = ?", [email]);
  if (existing.length > 0) {
    return res.status(409).json({ error: "This email is already registered" });
  }

  const [result] = await db.query(
    "INSERT INTO user (Full_name, email, phone_number, address, password) VALUES (?, ?, ?, ?, ?)",
    [name, email, phone, location, hashPassword(password)],
  );
  res.status(201).json({ id: result.insertId, name, email, phone, location });
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!isText(email, 100) || !isText(password, 100)) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const [[user]] = await db.query("SELECT * FROM user WHERE email = ?", [email]);
  if (!user || !checkPassword(password, user.password)) {
    return res.status(401).json({ error: "Wrong email or password" });
  }
  res.json({
    id: user.user_id,
    name: user.Full_name,
    email: user.email,
    phone: user.phone_number,
    location: user.address,
  });
});

app.get("/products", async (req, res) => {
  const [products] = await db.query(
    `SELECT product_id AS id, product_name AS name, categories AS category, description, price, label, image, alt
     FROM products
     ORDER BY product_id`,
  );
  res.json(products);
});

app.post("/orders", async (req, res) => {
  const { userId, items } = req.body ?? {};
  const validItems =
    Array.isArray(items) &&
    items.length > 0 &&
    items.length <= 100 &&
    items.every((item) => Number.isInteger(item?.productId) && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 100);
  if (!Number.isInteger(userId) || !validItems) {
    return res.status(400).json({ error: "A user and at least one item are required, with quantities from 1 to 100" });
  }

  const [[user]] = await db.query("SELECT user_id FROM user WHERE user_id = ?", [userId]);
  if (!user) {
    return res.status(400).json({ error: "User not found, please log in again" });
  }

  const [products] = await db.query("SELECT product_id, price FROM products WHERE product_id IN (?)", [
    items.map((item) => item.productId),
  ]);
  const prices = new Map(products.map((product) => [product.product_id, product.price]));
  if (items.some((item) => !prices.has(item.productId))) {
    return res.status(400).json({ error: "Product not found" });
  }

  const total = items.reduce((sum, item) => sum + prices.get(item.productId) * item.quantity, 0);

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    for (const item of items.toSorted((a, b) => a.productId - b.productId)) {
      const [stock] = await connection.query(
        "UPDATE products SET quantity = quantity - ? WHERE product_id = ? AND quantity >= ?",
        [item.quantity, item.productId, item.quantity],
      );
      if (stock.affectedRows === 0) {
        await connection.rollback();
        return res.status(409).json({ error: "Not enough stock for one of the products" });
      }
    }
    const [order] = await connection.query("INSERT INTO orders (user_id, amount) VALUES (?, ?)", [userId, total]);
    await connection.query("INSERT INTO orders_items (orders_id, product_id, quantity, price) VALUES ?", [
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
  if (!Number.isInteger(userId) || userId < 1) {
    return res.status(400).json({ error: "userId is required" });
  }

  const [orders] = await db.query(
    "SELECT orders_id AS id, status, amount AS total, created_at FROM orders WHERE user_id = ? ORDER BY orders_id DESC",
    [userId],
  );
  const [items] = await db.query(
    `SELECT orders_items.id, orders_items.orders_id AS order_id, orders_items.quantity,
       orders_items.price AS unit_price, products.product_name AS name
     FROM orders_items
     JOIN orders ON orders.orders_id = orders_items.orders_id
     JOIN products ON products.product_id = orders_items.product_id
     WHERE orders.user_id = ?`,
    [userId],
  );
  res.json(orders.map((order) => ({ ...order, items: items.filter((item) => item.order_id === order.id) })));
});

app.post("/addMessages", async (req, res) => {
  const { name, email, messages } = req.body ?? {};
  if (!isText(name, 100) || !isEmail(email) || !isText(messages, 5000)) {
    return res.status(400).json({ error: "A valid name, email and message are required" });
  }

  await db.query("INSERT INTO contact_messages (name, email, messages) VALUES (?, ?, ?)", [name, email, messages]);
  res.status(201).json({ message: "Message added successfully" });
});

app.use((err, req, res, next) => {
  if (err.code === "ER_DUP_ENTRY") {
    return res.status(409).json({ error: "This email is already registered" });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: "Invalid request" });
  }
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
