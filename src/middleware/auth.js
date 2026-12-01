const crypto = require("node:crypto");

// Sessions live in memory: restarting the server logs everyone out.
const sessions = new Map();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const attempt = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), attempt);
}

function login(db, phone, password) {
  const user = db.prepare("SELECT * FROM users WHERE phone = ?").get(phone);
  if (!user || typeof password !== "string" || !verifyPassword(password, user.password_hash)) {
    return null;
  }
  const token = crypto.randomBytes(24).toString("hex");
  const session = { id: user.id, name: user.name, role: user.role };
  sessions.set(token, session);
  return { token, user: session };
}

// Runs on every /api request except the login itself.
function authenticate() {
  return (req, res, next) => {
    if (req.method === "POST" && req.path === "/auth/login") return next();
    const header = req.get("Authorization") || "";
    const session = sessions.get(header.replace("Bearer ", ""));
    if (!session) {
      return res.status(401).json({ error: "UNAUTHORIZED", message: "Please log in" });
    }
    req.user = session;
    next();
  };
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ error: "FORBIDDEN", message: `Only the ${role} can do this` });
    }
    next();
  };
}

module.exports = { hashPassword, login, authenticate, requireRole };
