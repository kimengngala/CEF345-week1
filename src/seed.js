const { openDatabase } = require("./db");
const { hashPassword } = require("./middleware/auth");

const db = openDatabase();

const addUser = db.prepare(
  "INSERT OR IGNORE INTO users (name, phone, password_hash, role) VALUES (?, ?, ?, ?)"
);
addUser.run("Mami Ngum", "670000000", hashPassword("demo-owner"), "owner");
addUser.run("Assistant", "670000001", hashPassword("demo-assistant"), "assistant");

const { n } = db.prepare("SELECT COUNT(*) AS n FROM products").get();
if (n === 0) {
  const addProduct = db.prepare(
    `INSERT INTO products (name, unit, buy_price, sell_price, quantity, min_quantity)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  addProduct.run("Paracetamol 500mg", "strip", 100, 150, 120, 30);
  addProduct.run("Amoxicillin 500mg", "strip", 600, 900, 8, 20);
  addProduct.run("ORS sachet", "sachet", 150, 250, 60, 20);
  addProduct.run("Artemether-Lumefantrine", "box", 1200, 1800, 15, 15);
  addProduct.run("Ibuprofen 400mg", "strip", 200, 300, 80, 25);
}
console.log("Seeded: owner 670000000 / demo-owner, assistant 670000001 / demo-assistant");
