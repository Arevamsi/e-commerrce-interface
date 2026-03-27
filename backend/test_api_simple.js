const http = require('http');

function testLoginAPI() {
  const postData = JSON.stringify({
    email: 'admin@ecommerce.com',
    password: 'admin1234'
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = http.request(options, (res) => {
    console.log(`Status: ${res.statusCode}`);
    console.log(`Headers: ${JSON.stringify(res.headers)}`);
    
    res.setEncoding('utf8');
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    res.on('end', () => {
      console.log('Response:', data);
      try {
        const parsed = JSON.parse(data);
        if (res.statusCode === 200) {
          console.log('SUCCESS: API login works!');
        } else {
          console.log('ERROR: API returned error');
        }
      } catch (e) {
        console.log('ERROR: Invalid JSON response');
      }
    });
  });

  req.on('error', (e) => {
    console.error('Request error:', e.message);
  });

  req.write(postData);
  req.end();
}

testLoginAPI();
