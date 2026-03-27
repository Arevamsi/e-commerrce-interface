const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: __dirname + '/.env' });

async function testLogin() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT || 3306,
    });

    const email = 'admin@ecommerce.com';
    const password = 'admin1234';

    console.log('Testing login with:');
    console.log('Email:', email);
    console.log('Password:', password);

    // Simulate authController.login logic
    const [user] = await connection.query('SELECT * FROM users WHERE email = ?', [email]);
    console.log('User found:', user.length > 0 ? 'Yes' : 'No');
    
    if (user.length === 0) {
      console.log('ERROR: User not found');
      return;
    }

    console.log('User data:', {
      id: user[0].id,
      name: user[0].name,
      email: user[0].email,
      role: user[0].role,
      is_active: user[0].is_active
    });

    const isMatch = await bcrypt.compare(password, user[0].password);
    console.log('Password match:', isMatch ? 'Yes' : 'No');

    if (!isMatch) {
      console.log('ERROR: Invalid password');
      return;
    }

    // Block disabled accounts
    if (user[0].is_active === 0) {
      console.log('ERROR: Account disabled');
      return;
    }

    console.log('SUCCESS: Login would succeed!');

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    if (connection) await connection.end();
  }
}

testLogin();
