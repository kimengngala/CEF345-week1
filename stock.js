
const products = [
  {
    name: "Paracetamol",
    qty: 2,
    minQty: 5,
    costPrice: 500,
    sellingPrice: 700
  },
  {
    name: "Vitamin C",
    qty: 10,
    minQty: 3,
    costPrice: 1000,
    sellingPrice: 1500
  }
];

function stockReport() {
  console.log("PHARMACY STOCK REPORT");

  products.forEach(p => {
    console.log(`${p.name}: ${p.qty} units`);
  });
}

function lowStockReport() {
  products.forEach(p => {
    if (p.qty < p.minQty)  {
      console.log(`${p.name} is low in stock`);
    }
  });
}

stockReport();
lowStockReport();
function profitPerUnit(p) {
  return p.sellingPrice - p.costPrice;
}