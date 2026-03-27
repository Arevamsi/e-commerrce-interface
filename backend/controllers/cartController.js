const pool = require('../db');

async function getOrCreateCart(userId) {
  let [rows] = await pool.query('SELECT * FROM carts WHERE user_id = ?', [userId]);
  if (rows.length === 0) {
    const [result] = await pool.query('INSERT INTO carts (user_id) VALUES (?)', [userId]);
    const [newCart] = await pool.query('SELECT * FROM carts WHERE id = ?', [result.insertId]);
    return newCart[0];
  }
  return rows[0];
}

exports.getCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user.id);
    const [rows] = await pool.query(`
      SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.image_url 
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.cart_id = ?
      ORDER BY ci.id ASC
    `, [cart.id]);
    
    res.json(rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { product_id, quantity } = req.body;
    const cart = await getOrCreateCart(req.user.id);

    // Check if item exists
    const [item] = await pool.query('SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?', [cart.id, product_id]);
    
    if (item.length > 0) {
      // Update quantity
      await pool.query('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?', [quantity, item[0].id]);
    } else {
      // Add new item
      await pool.query('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)', [cart.id, product_id, quantity]);
    }
    
    // Return updated cart
    this.getCart(req, res);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const { id } = req.params; // cart_item id
    const { quantity } = req.body;
    
    if (quantity <= 0) {
      await pool.query('DELETE FROM cart_items WHERE id = ?', [id]);
    } else {
      await pool.query('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, id]);
    }
    
    this.getCart(req, res);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM cart_items WHERE id = ?', [id]);
    this.getCart(req, res);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.syncCart = async (req, res) => {
  try {
    const { items } = req.body; // Array of { product_id, quantity } from local storage
    if (!items || !Array.isArray(items)) return res.status(400).json({ error: 'Invalid cart format' });

    const cart = await getOrCreateCart(req.user.id);

    for (const item of items) {
      const [existing] = await pool.query('SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?', [cart.id, item.product_id]);
      if (existing.length === 0) {
        await pool.query('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)', [cart.id, item.product_id, item.quantity]);
      } else {
        await pool.query('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?', [item.quantity, existing[0].id]);
      }
    }
    
    this.getCart(req, res);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
