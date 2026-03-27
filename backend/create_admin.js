const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: __dirname + '/.env' });

async function createAdmin() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT || 3306,
    });

    // Check if admin already exists
    const [existingAdmin] = await connection.query(
      'SELECT * FROM users WHERE email = ?',
      ['admin@ecommerce.com']
    );

    if (existingAdmin.length > 0) {
      console.log('Admin user already exists!');
      return;
    }

    // Create admin user
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin1234', salt);

    const [result] = await connection.query(
      'INSERT INTO users (name, email, password, role, is_active) VALUES (?, ?, ?, ?, ?)',
      ['Admin User', 'admin@ecommerce.com', hashedPassword, 'admin', 1]
    );

    console.log('Admin user created successfully!');
    console.log('Email: admin@ecommerce.com');
    console.log('Password: admin1234');
    console.log('Please change the password after first login.');

  } catch (err) {
    console.error('Error creating admin:', err);
  } finally {
    if (connection) await connection.end();
  }
}

createAdmin();
