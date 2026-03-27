const pool = require('../db');

exports.createOrder = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    // Get cart
    const [cartRes] = await connection.query(`
      SELECT ci.product_id, ci.quantity, p.price 
      FROM cart_items ci
      JOIN carts c ON ci.cart_id = c.id
      JOIN products p ON ci.product_id = p.id
      WHERE c.user_id = ?
    `, [req.user.id]);
    
    if (cartRes.length === 0) {
      await connection.rollback();
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Calculate total amount
    const totalAmount = cartRes.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);

    // Create Order
    const [orderRes] = await connection.query(
      'INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)',
      [req.user.id, totalAmount, 'paid']
    );
    const orderId = orderRes.insertId;

    // Create Order Items and Update Stock
    for (const item of cartRes) {
      await connection.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
      
      await connection.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    // Clear Cart
    // MySQL DELETE with JOIN syntax
    await connection.query(`
      DELETE ci FROM cart_items ci
      JOIN carts c ON ci.cart_id = c.id
      WHERE c.user_id = ?
    `, [req.user.id]);

    await connection.commit();
    
    const [finalOrder] = await connection.query('SELECT * FROM orders WHERE id = ?', [orderId]);
    res.json(finalOrder[0]);
  } catch (err) {
    await connection.rollback();
    console.error(err.message);
    res.status(500).send('Server Error');
  } finally {
    connection.release();
  }
};

exports.getOrders = async (req, res) => {
  try {
    // MySQL JSON_ARRAYAGG
    const [rows] = await pool.query(`
      SELECT o.*, 
        COALESCE(
          (SELECT JSON_ARRAYAGG(JSON_OBJECT(
            'id', oi.id, 'product_id', oi.product_id, 'product_name', p.name, 'quantity', oi.quantity, 'price', oi.price
          ))
          FROM order_items oi
          JOIN products p ON oi.product_id = p.id
          WHERE oi.order_id = o.id),
          JSON_ARRAY()
        ) as items
      FROM orders o
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC
    `, [req.user.id]);
    
    // Parse items if they come back as string
    const parsedRows = rows.map(row => {
      if (typeof row.items === 'string') {
        try { row.items = JSON.parse(row.items); } catch(e) {}
      }
      return row;
    });

    res.json(parsedRows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT o.*, u.email as user_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const [result] = await pool.query(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Order not found' });
    
    const [updatedOrder] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
    res.json(updatedOrder[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
