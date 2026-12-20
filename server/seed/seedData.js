require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const Product = require('../models/Product');

const sampleProducts = [
  {
    name: 'NameTag Keychain (Customizable)',
    description:
      'Personalized 3D printed NameTag Keychain crafted with durable PLA+. Bulk 12+ Pcs price: ₹19/pc.',
    category: 'Custom Keychains',
    price: 29,
    mrp: 49,
    image:
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80',
    stock: 50,
    isPreOrder: false,
    isTrending: true,
    material: 'Standard PLA / PLA+',
  },
  {
    name: 'Ganesha Keychain (Happiness & Prosperity)',
    description:
      'Intricately 3D printed Lord Ganesha Keychain. Lightweight, durable, and ideal for gifting. Bulk 12+ Pcs price: ₹29/pc.',
    category: 'Custom Keychains',
    price: 39,
    mrp: 69,
    image:
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80',
    stock: 40,
    isPreOrder: false,
    isTrending: true,
    material: 'Matte PLA',
  },
  {
    name: 'Instagram Logo NFC Keychain',
    description:
      'Smart NFC-enabled Instagram Logo Keychain — tap with any smartphone to open your profile instantly. Bulk 12+ Pcs price: ₹39/pc.',
    category: 'Custom Keychains',
    price: 49,
    mrp: 99,
    image:
      'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=800&q=80',
    stock: 30,
    isPreOrder: false,
    isTrending: true,
    material: 'PLA+ with NFC Chip',
  },
  {
    name: 'Business Card NFC Keychain',
    description:
      'Smart NFC Business Card Keychain with your company name & logo. Share contact details with a single tap. Bulk 12+ Pcs price: ₹109/pc.',
    category: 'Custom Keychains',
    price: 129,
    mrp: 199,
    image:
      'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=800&q=80',
    stock: 25,
    isPreOrder: false,
    isTrending: false,
    material: 'PLA+ with NFC Chip',
  },
  {
    name: 'Virat Kohli Jersey Keychain',
    description:
      '3D printed Virat Kohli #18 jersey keychain for cricket fans. Bulk 12+ Pcs price: ₹269/pc.',
    category: 'Custom Keychains',
    price: 289,
    mrp: 349,
    image:
      'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80',
    stock: 15,
    isPreOrder: false,
    isTrending: true,
    material: 'Dual-Color PLA+',
  },
  {
    name: 'Rotating Brake Disc Keychain V2',
    description:
      'Realistic 3D printed rotating brake disc & caliper keychain for car and bike enthusiasts. Bulk 12+ Pcs price: ₹29/pc.',
    category: 'Custom Keychains',
    price: 39,
    mrp: 79,
    image:
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=80',
    stock: 35,
    isPreOrder: false,
    isTrending: true,
    material: 'Metallic Silver PLA',
  },
  {
    name: 'BMW M4 GT3 EVO DTM Race Car Model',
    description:
      'Detailed 3D printed BMW M4 GT3 EVO DTM Race Car desk display model. Bulk 12+ Pcs price: ₹369/pc.',
    category: '3D Models',
    price: 389,
    mrp: 499,
    image:
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80',
    stock: 10,
    isPreOrder: false,
    isTrending: true,
    material: 'Silk / Matte PLA',
  },
  {
    name: '2026 F1 Tyre Pen Pot - Pirelli',
    description:
      'Stacked F1 Pirelli racing tyre pen pot & desk organizer. Bulk 12+ Pcs price: ₹409/pc.',
    category: '3D Models',
    price: 429,
    mrp: 599,
    image:
      'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=800&q=80',
    stock: 12,
    isPreOrder: false,
    isTrending: false,
    material: 'Matte Black PLA+',
  },
  {
    name: 'Engine Piston Lamp (LED Lamp Kit)',
    description:
      '3D printed Engine Piston LED desk lamp — a statement piece for workshops, gaming setups, and garages. Bulk 12+ Pcs price: ₹879/pc.',
    category: '3D Models',
    price: 999,
    mrp: 1299,
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    stock: 0,
    isPreOrder: true,
    isTrending: true,
    material: 'Metallic PLA + LED Kit',
  },
  {
    name: 'Stand Brake Disc Lamp V2 – BMW M',
    description:
      'Glowing BMW M-style Brake Disc LED Stand Lamp. Made to order with custom lighting. Bulk 12+ Pcs price: ₹1659/pc.',
    category: '3D Models',
    price: 1699,
    mrp: 2199,
    image:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
    stock: 0,
    isPreOrder: true,
    isTrending: true,
    material: 'PLA+ & LED Strip',
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    const adminEmail = process.env.ADMIN_EMAIL || 'thanks3d.india@gmail.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

    const existingAdmin = await Admin.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await Admin.create({
        name: 'Thanks3D.india Admin',
        email: adminEmail,
        password: adminPassword,
      });
      console.log(`Admin created: ${adminEmail}`);
    } else {
      console.log(`Admin already exists: ${adminEmail}`);
    }

    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      await Product.insertMany(sampleProducts);
      console.log(`Seeded ${sampleProducts.length} Thanks3D.india catalog products.`);
    } else {
      console.log(`Products already exist (${productCount}). Skipping product seed.`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
