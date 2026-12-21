import mysql from "mysql2";

const db = mysql.createConnection({
  host: "localhost",
  user: "your_username",
  password: "",
  database: "bitar_store ",
});

export default db;