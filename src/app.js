const { saleRepository } = require("./repositories/saleRepository");
const { saleService } = require("./services/saleService");
const { saleController } = require("./controllers/saleController");
const { saleRoutes } = require("./routes/sales");
const express = require("express");
const { AppError } = require("./errors");
const { productRepository } = require("./repositories/productRepository");
const { productService } = require("./services/productService");
const { productController } = require("./controllers/productController");
const { productRoutes } = require("./routes/products");
const { authRoutes } = require("./routes/auth");
const { authenticate } = require("./middleware/auth");

function createApp(db) {
  const app = express();
  app.use(express.json());
  app.use(express.static("public"));
  app.use("/api", authenticate());

  app.use("/api/auth", authRoutes(db));
  const products = productController(productService(productRepository(db)));
  app.use("/api/products", productRoutes(products));
  const sales = saleController(saleService(saleRepository(db)));

  app.use("/api/sales", saleRoutes(sales));
  // Every thrown error ends up here. Express needs all four parameters.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof AppError) {
      return res
        .status(err.status)
        .json({ error: err.code, message: err.message });
    }
    if (err.type === "entity.parse.failed") {
      return res
        .status(400)
        .json({ error: "VALIDATION_ERROR", message: "Invalid JSON" });
    }
    console.error(err);
    res
      .status(500)
      .json({ error: "INTERNAL", message: "Something went wrong" });
  });

  return app;
}

module.exports = { createApp };
