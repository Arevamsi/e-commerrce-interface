const mysql = require('mysql2/promise');
require('dotenv').config({ path: __dirname + '/.env' });

const products = [
  {
    name: "Wireless Noise-Canceling Headphones",
    description: "Premium over-ear headphones with active noise cancellation and 30-hour battery life. Experience studio-quality sound anywhere.",
    price: 299.99,
    stock: 50,
    category_id: 1, // Electronics
    image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"
  },
  {
    name: "Smartphone Pro Max",
    description: "The latest flagship smartphone featuring a stunning OLED display, professional-grade camera system, and ultra-fast processor.",
    price: 999.99,
    stock: 25,
    category_id: 1, // Electronics
    image_url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80"
  },
  {
    name: "Classic White T-Shirt",
    description: "100% organic cotton classic fit t-shirt. Breathable, comfortable, and an essential piece for any wardrobe.",
    price: 24.99,
    stock: 150,
    category_id: 2, // Clothing
    image_url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80"
  },
  {
    name: "Vintage Leather Jacket",
    description: "Premium genuine leather jacket with classic styling, durable zippers, and comfortable inner lining.",
    price: 199.99,
    stock: 15,
    category_id: 2, // Clothing
    image_url: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80"
  },
  {
    name: "Handcrafted Ceramic Mug",
    description: "Artisan-made ceramic coffee mug with a beautiful glaze finish. Microwave and dishwasher safe.",
    price: 18.50,
    stock: 80,
    category_id: 3, // Home & Garden
    image_url: "https://images.unsplash.com/photo-1481833761820-0509d3217039?w=800&q=80"
  },
  {
    name: "Minimalist Desk Lamp",
    description: "Modern LED desk lamp with adjustable brightness and color temperature settings. Perfect for reading or working.",
    price: 45.00,
    stock: 40,
    category_id: 3, // Home & Garden
    image_url: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80"
  },
  {
    name: "Premium Yoga Mat",
    description: "Eco-friendly, non-slip yoga mat with alignment lines to help perfect your posture during practice.",
    price: 39.99,
    stock: 100,
    category_id: 4, // Sports
    image_url: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&q=80"
  },
  {
    name: "Adjustable Dumbbell Set",
    description: "Space-saving adjustable dumbbells that let you change weights easily from 5 to 50 lbs with a simple dial.",
    price: 149.99,
    stock: 10,
    category_id: 4, // Sports
    image_url: "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&q=80"
  }
];

async function seedProducts() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT || 3306,
    });

    console.log('Clearing old products...');
    await connection.query('DELETE FROM products');
    
    console.log('Inserting sample products...');
    for (const p of products) {
      await connection.query(
        'INSERT INTO products (name, description, price, stock, category_id, image_url) VALUES (?, ?, ?, ?, ?, ?)',
        [p.name, p.description, p.price, p.stock, p.category_id, p.image_url]
      );
    }

    console.log('Successfully seeded 8 products with beautiful images!');
    await connection.end();
  } catch (err) {
    console.error('Error seeding products:', err);
  }
}

seedProducts();
