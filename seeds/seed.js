const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('../models/Category');
const Product = require('../models/Product');

dotenv.config({ path: '../.env' });

const categories = [
  { name: 'Electronics', description: 'Electronic devices and gadgets' },
  { name: 'Clothing', description: 'Fashion and apparel' },
  { name: 'Books', description: 'Books and literature' },
  { name: 'Home & Kitchen', description: 'Home appliances and kitchen items' }
];

const products = [
  {
    name: 'Smartphone X',
    description: 'Latest smartphone with advanced features',
    price: 999,
    stock: 25,
    category: null, // سيتم تعيينه ديناميكياً
    imageUrl: 'https://via.placeholder.com/300?text=Smartphone'
  },
  {
    name: 'Laptop Pro',
    description: 'High-performance laptop for professionals',
    price: 1499,
    stock: 15,
    category: null,
    imageUrl: 'https://via.placeholder.com/300?text=Laptop'
  },
  {
    name: 'Wireless Headphones',
    description: 'Premium noise-cancelling headphones',
    price: 299,
    stock: 50,
    category: null,
    imageUrl: 'https://via.placeholder.com/300?text=Headphones'
  },
  {
    name: 'Cotton T-Shirt',
    description: 'Comfortable 100% cotton t-shirt',
    price: 29,
    stock: 100,
    category: null,
    imageUrl: 'https://via.placeholder.com/300?text=T-Shirt'
  },
  {
    name: 'Denim Jeans',
    description: 'Classic fit denim jeans',
    price: 59,
    stock: 75,
    category: null,
    imageUrl: 'https://via.placeholder.com/300?text=Jeans'
  },
  {
    name: 'JavaScript: The Good Parts',
    description: 'Classic book on JavaScript',
    price: 25,
    stock: 40,
    category: null,
    imageUrl: 'https://via.placeholder.com/300?text=JS+Book'
  },
  {
    name: 'Clean Code',
    description: 'A handbook of agile software craftsmanship',
    price: 35,
    stock: 30,
    category: null,
    imageUrl: 'https://via.placeholder.com/300?text=Clean+Code'
  },
  {
    name: 'Coffee Maker',
    description: 'Automatic drip coffee maker',
    price: 89,
    stock: 20,
    category: null,
    imageUrl: 'https://via.placeholder.com/300?text=Coffee+Maker'
  }
];

// ربط المنتجات بالفئات
const categoryMap = {
  'Electronics': [0, 1, 2], // indices of products
  'Clothing': [3, 4],
  'Books': [5, 6],
  'Home & Kitchen': [7]
};

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected for seeding...');

    // مسح البيانات القديمة
    await Category.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️  Old data cleared');

    // إدراج الفئات
    const insertedCategories = await Category.insertMany(categories);
    console.log(`✅ ${insertedCategories.length} categories inserted`);

    // ربط الفئات بالمنتجات
    insertedCategories.forEach(cat => {
      const indices = categoryMap[cat.name];
      if (indices) {
        indices.forEach(i => {
          products[i].category = cat._id;
        });
      }
    });

    // إدراج المنتجات
    const insertedProducts = await Product.insertMany(products);
    console.log(`✅ ${insertedProducts.length} products inserted`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📊 Summary:');
    insertedCategories.forEach(cat => {
      console.log(`   • ${cat.name}: ${products.filter(p => p.category.toString() === cat._id.toString()).length} products`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();