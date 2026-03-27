const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: __dirname + '/.env' });

async function updateAdminPassword() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT || 3306,
    });

    // Check if admin exists
    const [admin] = await connection.query(
      'SELECT * FROM users WHERE email = ?',
      ['admin@ecommerce.com']
    );

    if (admin.length === 0) {
      console.log('Admin user not found!');
      return;
    }

    // Update admin password
    const salt = await bcrypt.genSalt(10);
    const newPassword = 'admin1234';
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await connection.query(
      'UPDATE users SET password = ? WHERE email = ?',
      [hashedPassword, 'admin@ecommerce.com']
    );

    console.log('Admin password updated successfully!');
    console.log('Email: admin@ecommerce.com');
    console.log('New Password: admin1234');
    console.log('You can now login with the new password.');

  } catch (err) {
    console.error('Error updating admin password:', err);
  } finally {
    if (connection) await connection.end();
  }
}

updateAdminPassword();
