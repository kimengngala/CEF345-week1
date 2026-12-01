const { NotFoundError, InsufficientStockError } = require("../errors");

function saleRepository(db) {
  function createSale(input) {
    const { customerId, userId, paymentMethod, items } = input;

    db.exec("BEGIN TRANSACTION");

    try {
      if (paymentMethod === "credit") {
        const customer = db
          .prepare("SELECT id FROM customers WHERE id = ?")
          .get(customerId);

        if (!customer) {
          throw new NotFoundError("Customer not found");
        }
      }

      let totalAmount = 0;
      const saleItems = [];

      for (const item of items) {
        const product = db
          .prepare("SELECT * FROM products WHERE id = ?")
          .get(item.productId);

        if (!product) {
          throw new NotFoundError(`No product with id ${item.productId}`);
        }

        if (product.quantity < item.quantity) {
          throw new InsufficientStockError(product.name, product.quantity);
        }

        const subtotal = product.sell_price * item.quantity;
        totalAmount += subtotal;

        saleItems.push({
          productId: product.id,
          quantity: item.quantity,
          unitPrice: product.sell_price,
          subtotal,
        });

        db.prepare(
          "UPDATE products SET quantity = quantity - ? WHERE id = ?",
        ).run(item.quantity, product.id);
      }

      const saleResult = db
        .prepare(
          `
        INSERT INTO sales
        (customer_id, user_id, total_amount, payment_method)
        VALUES (?, ?, ?, ?)
      `,
        )
        .run(customerId || null, userId, totalAmount, paymentMethod);

      const saleId = saleResult.lastInsertRowid;

      const insertItem = db.prepare(`
        INSERT INTO sale_items
        (sale_id, product_id, quantity, unit_price, subtotal)
        VALUES (?, ?, ?, ?, ?)
      `);

      for (const item of saleItems) {
        insertItem.run(
          saleId,
          item.productId,
          item.quantity,
          item.unitPrice,
          item.subtotal,
        );
      }

      if (paymentMethod === "credit" && customerId) {
        db.prepare(
          `
          UPDATE customers
          SET balance = balance + ?
          WHERE id = ?
        `,
        ).run(totalAmount, customerId);
      }

      db.exec("COMMIT");

      return {
        id: Number(saleId),
        customerId: customerId || null,
        userId,
        totalAmount,
        paymentMethod,
        items: saleItems,
      };
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  return { createSale };
}

module.exports = { saleRepository };
