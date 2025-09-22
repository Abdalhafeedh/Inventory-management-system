const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory data storage
let products = [];
let stockMovements = [];
let nextProductId = 1;

// Helper functions
function createProduct(name, sku, unit, reorderLevel = 0) {
  const product = {
    id: nextProductId++,
    name: name.trim(),
    sku: sku.trim(),
    unit: unit.trim(),
    reorder_level: parseInt(reorderLevel) || 0,
    created_at: new Date().toISOString()
  };
  products.push(product);
  return product;
}

function listProducts() {
  return products.map(product => ({
    ...product,
    current_stock: currentLevel(product.id)
  }));
}

function recordMovement(productId, qty, type) {
  const movement = {
    id: Date.now(),
    product_id: parseInt(productId),
    qty: parseInt(qty),
    type: type, // 'in' or 'out'
    timestamp: new Date().toISOString()
  };
  stockMovements.push(movement);
  return movement;
}

function currentLevel(productId) {
  const movements = stockMovements.filter(m => m.product_id === parseInt(productId));
  return movements.reduce((total, movement) => {
    return movement.type === 'in' ? total + movement.qty : total - movement.qty;
  }, 0);
}

function lowStock() {
  return products.filter(product => {
    const stock = currentLevel(product.id);
    return stock <= product.reorder_level;
  }).map(product => ({
    ...product,
    current_stock: currentLevel(product.id)
  }));
}

// API Routes

// Products endpoints
app.post('/api/products', (req, res) => {
  const { name, sku, unit, reorder_level } = req.body;
  
  // Validation
  if (!name || !sku || !unit) {
    return res.status(400).json({ error: 'Name, SKU, and unit are required' });
  }
  
  if (products.find(p => p.sku === sku.trim())) {
    return res.status(400).json({ error: 'SKU already exists' });
  }
  
  try {
    const product = createProduct(name, sku, unit, reorder_level);
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ error: 'Invalid product data' });
  }
});

app.get('/api/products', (req, res) => {
  res.json(listProducts());
});

// Stock endpoints
app.post('/api/stock/in', (req, res) => {
  const { product_id, qty } = req.body;
  
  if (!product_id || !qty) {
    return res.status(400).json({ error: 'Product ID and quantity are required' });
  }
  
  if (qty <= 0) {
    return res.status(400).json({ error: 'Quantity must be positive' });
  }
  
  const product = products.find(p => p.id === parseInt(product_id));
  if (!product) {
    return res.status(400).json({ error: 'Product not found' });
  }
  
  try {
    const movement = recordMovement(product_id, qty, 'in');
    res.status(201).json({
      ...movement,
      new_stock_level: currentLevel(product_id)
    });
  } catch (error) {
    res.status(400).json({ error: 'Invalid stock data' });
  }
});

app.post('/api/stock/out', (req, res) => {
  const { product_id, qty } = req.body;
  
  if (!product_id || !qty) {
    return res.status(400).json({ error: 'Product ID and quantity are required' });
  }
  
  if (qty <= 0) {
    return res.status(400).json({ error: 'Quantity must be positive' });
  }
  
  const product = products.find(p => p.id === parseInt(product_id));
  if (!product) {
    return res.status(400).json({ error: 'Product not found' });
  }
  
  const currentStock = currentLevel(product_id);
  if (currentStock < qty) {
    return res.status(400).json({ error: 'Insufficient stock' });
  }
  
  try {
    const movement = recordMovement(product_id, qty, 'out');
    res.status(201).json({
      ...movement,
      new_stock_level: currentLevel(product_id)
    });
  } catch (error) {
    res.status(400).json({ error: 'Invalid stock data' });
  }
});

app.get('/api/stock/level', (req, res) => {
  const { product_id } = req.query;
  
  if (!product_id) {
    return res.status(400).json({ error: 'Product ID is required' });
  }
  
  const product = products.find(p => p.id === parseInt(product_id));
  if (!product) {
    return res.status(400).json({ error: 'Product not found' });
  }
  
  res.json({
    product_id: parseInt(product_id),
    qty: currentLevel(product_id)
  });
});

// Alerts endpoint
app.get('/api/alerts/low-stock', (req, res) => {
  res.json(lowStock());
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Inventory Management System running on http://0.0.0.0:${PORT}`);
  console.log('Ready to accept requests');
});
