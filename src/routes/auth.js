const express = require("express");
const { login } = require("../middleware/auth");

function authRoutes(db) {
  const router = express.Router();
  router.post("/login", (req, res) => {
    const { phone, password } = req.body || {};
    const result = login(db, phone, password);
    if (!result) {
      return res.status(401).json({ error: "UNAUTHORIZED", message: "Wrong phone or password" });
    }
    res.json(result);
  });
  return router;
}

module.exports = { authRoutes };
