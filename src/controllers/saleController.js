function saleController(service) {
  return {
    create(req, res) {
      const sale = service.create({
        ...req.body,
        userId: req.user.id,
      });

      res.status(201).json({
        message: "Sale recorded successfully",
        sale,
      });
    },
  };
}

module.exports = { saleController };
