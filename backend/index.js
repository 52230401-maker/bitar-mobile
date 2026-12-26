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

const PORT = 5000;

app.listen(PORT, () => {
  console.log("Server is running on port 5000");
});

app.get("/status", (req, res) => {
  res.send("Server is running");
});

app.post("/addMessages", (req, res) => {
  const { name , email, messages } = req.body;
  if(!name || !email || !messages) {
    return res.status(400).json({ error: "Name, email, and messages are required" });
  }
  const query = "INSERT INTO messages (name, email, messages) VALUES (?, ?, ?)";
  db.query(query, [name, email, messages], (err, result) => {
    if (err) {
      console.error("Error inserting message:", err);
      return res.status(500).json({ error: "Internal server error" });
    }
    res.status(201).json({ message: "Message added successfully" });
  });
});
