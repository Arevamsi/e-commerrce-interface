const axios = require('axios');

async function testLoginAPI() {
  try {
    const response = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@ecommerce.com',
      password: 'admin1234'
    });
    
    console.log('SUCCESS: API login works!');
    console.log('Response:', response.data);
  } catch (error) {
    console.error('ERROR: API login failed');
    console.error('Status:', error.response?.status);
    console.error('Message:', error.response?.data || error.message);
  }
}

testLoginAPI();
