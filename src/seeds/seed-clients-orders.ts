import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { genSalt, hash } from 'bcryptjs';

dotenv.config();

const TENANT_ID = '6a7057832464e01161dbee96';

// Schema Definitions
const ClientSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  telegramId: { type: Number, default: null },
  phone: { type: String, default: null },
  password: { type: String, default: null },
  fullName: { type: String, default: null },
  address: { type: String, default: null },
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
  favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  ordersCount: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  isBlocked: { type: Boolean, default: false }
}, { timestamps: true });

const ProductSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  title: { type: String, required: true },
  price: { type: Number, required: true },
  discount_price: { type: Number, default: 0 },
  inStock: { type: Boolean, default: true },
  viewsCount: { type: Number, default: 0 }
}, { timestamps: true });

const OrderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
}, { _id: false });

const OrderSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  items: [OrderItemSchema],
  totalPrice: { type: Number, required: true },
  orderId: { type: Number, required: true },
  status: { type: String, enum: ['NEW', 'CONFIRMED', 'SHIPPING', 'DELIVERED', 'CANCELLED'], default: 'NEW' },
  address: { type: String, default: null },
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
  deliveryType: { type: String, enum: ['DELIVERY', 'PICKUP'], default: 'DELIVERY' },
  comment: { type: String, default: null },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

const CounterSchema = new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId, required: true },
  seq: { type: Number, required: true, default: 0 }
}, { timestamps: true });

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';
  console.log(`Connecting to MongoDB at: ${uri}`);
  await mongoose.connect(uri);
  console.log('Connected to MongoDB.');

  const Client = mongoose.model('Client', ClientSchema, 'clients');
  const Product = mongoose.model('Product', ProductSchema, 'products');
  const Order = mongoose.model('Order', OrderSchema, 'orders');
  const Counter = mongoose.model('Counter', CounterSchema, 'counters');

  // 1. Clear existing orders and clients for this tenant to start fresh
  console.log('Clearing existing test clients, orders, and counters...');
  await Client.deleteMany({ tenantId: TENANT_ID });
  await Order.deleteMany({ tenantId: TENANT_ID });
  await Counter.deleteMany({ _id: new mongoose.Types.ObjectId(TENANT_ID) });
  
  // Drop deprecated index if exists
  try {
    await Order.collection.dropIndex('tenantId_1_orderNumber_1');
    console.log('Dropped deprecated index: tenantId_1_orderNumber_1');
  } catch (err) {
    // Index may not exist, ignore
  }
  
  console.log('Cleared existing data.');

  // 2. Fetch products to link to favorites and orders
  const products = await Product.find({ tenantId: TENANT_ID }).exec();
  if (products.length === 0) {
    console.error('No products found for this tenant. Please run "npm run seed:data" first!');
    await mongoose.disconnect();
    return;
  }

  const iphone = products.find(p => p.title.includes('iPhone 15 Pro Max')) || products[0];
  const airpods = products.find(p => p.title.includes('AirPods')) || products[1] || products[0];
  const macbook = products.find(p => p.title.includes('MacBook Air')) || products[2] || products[0];
  const s24 = products.find(p => p.title.includes('S24 Ultra')) || products[3] || products[0];
  const powerbank = products.find(p => p.title.includes('Powerbank')) || products[4] || products[0];

  const salt = await genSalt(10);
  const passwordHash = await hash('password123', salt);

  console.log('Seeding clients...');
  
  // Create Client 1 (Ali Valiyev)
  const client1 = await Client.create({
    tenantId: new mongoose.Types.ObjectId(TENANT_ID),
    phone: '+998901234567',
    password: passwordHash,
    fullName: 'Ali Valiyev',
    address: 'Toshkent sh., Chilonzor tumani, 9-daha, 12-uy',
    lat: 41.282512,
    lng: 69.213854,
    favorites: [iphone._id, airpods._id],
    isActive: true,
    isBlocked: false
  });

  // Create Client 2 (Madina Karimova)
  const client2 = await Client.create({
    tenantId: new mongoose.Types.ObjectId(TENANT_ID),
    phone: '+998912345678',
    password: passwordHash,
    fullName: 'Madina Karimova',
    address: 'Toshkent sh., Yunusobod tumani, 11-daha, 4-uy',
    lat: 41.361921,
    lng: 69.289412,
    favorites: [macbook._id],
    isActive: true,
    isBlocked: false
  });

  // Create Client 3 (Dilshod Rahimov)
  const client3 = await Client.create({
    tenantId: new mongoose.Types.ObjectId(TENANT_ID),
    phone: '+998933456789',
    password: passwordHash,
    fullName: 'Dilshod Rahimov',
    address: 'Toshkent sh., Olmazor tumani, Qoraqamish, 24-uy',
    lat: 41.352481,
    lng: 69.218521,
    favorites: [s24._id, powerbank._id],
    isActive: true,
    isBlocked: false
  });

  // Create Client 4 (Blocked user: Jamshid Qodirov)
  await Client.create({
    tenantId: new mongoose.Types.ObjectId(TENANT_ID),
    phone: '+998944567890',
    password: passwordHash,
    fullName: 'Jamshid Qodirov',
    address: 'Toshkent sh., Yakkasaroy tumani, Bobur ko\'chasi, 15-uy',
    lat: 41.295241,
    lng: 69.254124,
    favorites: [],
    isActive: true,
    isBlocked: true
  });

  console.log('Clients seeded successfully.');

  console.log('Seeding orders...');

  // Orders for Client 1
  const c1Order1TotalPrice = iphone.price;
  const order1 = await Order.create({
    tenantId: new mongoose.Types.ObjectId(TENANT_ID),
    clientId: client1._id,
    items: [
      { productId: iphone._id, quantity: 1, price: iphone.price }
    ],
    totalPrice: c1Order1TotalPrice,
    orderId: 1,
    status: 'DELIVERED',
    address: 'Toshkent sh., Chilonzor tumani, 9-daha, 12-uy',
    lat: 41.282512,
    lng: 69.213854,
    deliveryType: 'DELIVERY',
    comment: 'Домофон 12. Пожалуйста, позвоните за 15 минут.'
  });

  const c1Order2TotalPrice = airpods.price * 2;
  const order2 = await Order.create({
    tenantId: new mongoose.Types.ObjectId(TENANT_ID),
    clientId: client1._id,
    items: [
      { productId: airpods._id, quantity: 2, price: airpods.price }
    ],
    totalPrice: c1Order2TotalPrice,
    orderId: 2,
    status: 'NEW',
    address: 'Toshkent sh., Chilonzor tumani, 9-daha, 12-uy',
    lat: 41.282512,
    lng: 69.213854,
    deliveryType: 'DELIVERY',
    comment: 'Оставить у консьержа'
  });

  // Update Client 1 stats
  client1.ordersCount = 2;
  client1.totalSpent = c1Order1TotalPrice + c1Order2TotalPrice;
  await client1.save();


  // Order for Client 2
  const c2OrderTotalPrice = macbook.price;
  await Order.create({
    tenantId: new mongoose.Types.ObjectId(TENANT_ID),
    clientId: client2._id,
    items: [
      { productId: macbook._id, quantity: 1, price: macbook.price }
    ],
    totalPrice: c2OrderTotalPrice,
    orderId: 3,
    status: 'CONFIRMED',
    address: 'Toshkent sh., Yunusobod tumani, 11-daha, 4-uy',
    lat: 41.361921,
    lng: 69.289412,
    deliveryType: 'DELIVERY',
    comment: 'Доставка после 18:00'
  });

  // Update Client 2 stats
  client2.ordersCount = 1;
  client2.totalSpent = c2OrderTotalPrice;
  await client2.save();


  // Order for Client 3
  const c3OrderTotalPrice = s24.price + (powerbank.price * 3);
  await Order.create({
    tenantId: new mongoose.Types.ObjectId(TENANT_ID),
    clientId: client3._id,
    items: [
      { productId: s24._id, quantity: 1, price: s24.price },
      { productId: powerbank._id, quantity: 3, price: powerbank.price }
    ],
    totalPrice: c3OrderTotalPrice,
    orderId: 4,
    status: 'DELIVERED',
    address: null,
    lat: null,
    lng: null,
    deliveryType: 'PICKUP',
    comment: 'Заберу сам во вторник'
  });

  // Update Client 3 stats
  client3.ordersCount = 1;
  client3.totalSpent = c3OrderTotalPrice;
  await client3.save();

  // Create Counter sequence record
  await Counter.create({
    _id: new mongoose.Types.ObjectId(TENANT_ID),
    seq: 4
  });

  console.log('Orders seeded successfully.');
  console.log('\nDatabase seeding for clients and orders finished successfully!');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
