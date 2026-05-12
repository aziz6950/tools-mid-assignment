const express = require('express');
const cors = require('cors');
const path = require('path');
const products = require('./products.json');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

let cartItems = [];

app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const product = products.find(item => item.id === id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

app.get('/api/cart', (req, res) => {
  res.json(cartItems);
});

app.post('/api/cart', (req, res) => {
  const { productId, quantity } = req.body;
  if (typeof productId !== 'number' || quantity < 1) {
    return res.status(400).json({ error: 'Invalid cart payload' });
  }

  const existing = cartItems.find(item => item.id === productId);
  if (existing) {
    return res.status(400).json({ error: 'Product already in cart' });
  }

  const product = products.find(item => item.id === productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const cartItem = { ...product, quantity };
  cartItems.push(cartItem);
  res.json(cartItem);
});

app.patch('/api/cart/:id', (req, res) => {
  const id = Number(req.params.id);
  const quantity = Number(req.body.quantity);

  if (quantity < 1) {
    return res.status(400).json({ error: 'Quantity must be at least 1' });
  }

  const item = cartItems.find(cartItem => cartItem.id === id);
  if (!item) {
    return res.status(404).json({ error: 'Item not in cart' });
  }

  item.quantity = quantity;
  res.json(item);
});

app.delete('/api/cart/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = cartItems.findIndex(cartItem => cartItem.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Item not in cart' });
  }

  cartItems.splice(index, 1);
  res.json({ success: true });
});

app.post('/api/order', (req, res) => {
  const { items, total } = req.body;
  if (!Array.isArray(items) || typeof total !== 'number') {
    return res.status(400).json({ error: 'Invalid order payload' });
  }

  cartItems = [];
  res.json({ success: true, orderId: Date.now() });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
