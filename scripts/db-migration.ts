import mongoose from 'mongoose';
import * as dotenv from 'dotenv';

dotenv.config();

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';

async function run() {
  console.log('--- STARTING DATABASE MIGRATION & ENRICHMENT ---');
  console.log(`Connecting to: ${uri}`);
  await mongoose.connect(uri);
  console.log('Connected to MongoDB successfully.');

  const db = mongoose.connection.db;

  // 1. Rename old latitude/longitude fields to lat/lng in clients
  console.log('Renaming latitude/longitude to lat/lng in clients...');
  
  // Find all clients that have old field names
  const clientsWithOldFields = await db.collection('clients').find({
    $or: [
      { latitude: { $exists: true } },
      { longitude: { $exists: true } }
    ]
  }).toArray();

  console.log(`Found ${clientsWithOldFields.length} clients with old coordinates format.`);
  for (const client of clientsWithOldFields) {
    const update: any = {};
    if ((client as any).latitude !== undefined) {
      update.lat = (client as any).latitude;
    }
    if ((client as any).longitude !== undefined) {
      update.lng = (client as any).longitude;
    }
    
    await db.collection('clients').updateOne(
      { _id: client._id },
      { 
        $set: update,
        $unset: { latitude: '', longitude: '' } // Delete old fields
      }
    );
  }

  // Set default lat/lng for clients if they don't exist
  const clientsDefaultRes = await db.collection('clients').updateMany(
    { lat: { $exists: false } },
    { $set: { lat: null, lng: null } }
  );
  console.log(`Set default null lat/lng for ${clientsDefaultRes.modifiedCount} clients.`);

  // 2. Rename old latitude/longitude fields to lat/lng in orders
  console.log('Renaming latitude/longitude to lat/lng in orders...');
  const ordersWithOldFields = await db.collection('orders').find({
    $or: [
      { latitude: { $exists: true } },
      { longitude: { $exists: true } }
    ]
  }).toArray();

  console.log(`Found ${ordersWithOldFields.length} orders with old coordinates format.`);
  for (const order of ordersWithOldFields) {
    const update: any = {};
    if ((order as any).latitude !== undefined) {
      update.lat = (order as any).latitude;
    }
    if ((order as any).longitude !== undefined) {
      update.lng = (order as any).longitude;
    }
    
    await db.collection('orders').updateOne(
      { _id: order._id },
      { 
        $set: update,
        $unset: { latitude: '', longitude: '' } // Delete old fields
      }
    );
  }

  // Set defaults for orders if missing
  const ordersDefaultRes = await db.collection('orders').updateMany(
    { deliveryType: { $exists: false } },
    {
      $set: {
        deliveryType: 'DELIVERY',
        comment: null,
        lat: null,
        lng: null
      }
    }
  );
  console.log(`Set default fields on ${ordersDefaultRes.modifiedCount} orders.`);

  // Enrich orders that lack comments/coordinates for a better testing experience
  const orders = await db.collection('orders').find({}).toArray();
  let enrichedOrdersCount = 0;
  for (let i = 0; i < orders.length; i++) {
    const order = orders[i];
    const update: any = {};
    
    if (!order.comment && i % 2 === 0) {
      update.comment = i % 4 === 0 
        ? 'Домофон 12. Пожалуйста, позвоните за 15 минут.' 
        : 'Пожалуйста, оставьте заказ у двери.';
    }
    
    if (!order.address && order.deliveryType !== 'PICKUP') {
      update.address = i % 2 === 0 
        ? 'Toshkent sh., Chilonzor tumani, 9-daha, 12-uy' 
        : 'Toshkent sh., Yunusobod tumani, 11-daha, 4-uy';
      update.lat = i % 2 === 0 ? 41.282512 : 41.361921;
      update.lng = i % 2 === 0 ? 69.213854 : 69.289412;
    }

    if (Object.keys(update).length > 0) {
      await db.collection('orders').updateOne({ _id: order._id }, { $set: update });
      enrichedOrdersCount++;
    }
  }
  console.log(`Enriched ${enrichedOrdersCount} orders with mock comments/addresses.`);

  // 3. Products migration (discount_price, inStock, viewsCount, options, variants)
  console.log('Migrating Products: setting default values...');
  const productsRes = await db.collection('products').updateMany(
    { inStock: { $exists: false } },
    {
      $set: {
        inStock: true,
        discount_price: 0,
        viewsCount: 0,
        options: [],
        variants: []
      }
    }
  );
  console.log(`Set default fields on ${productsRes.modifiedCount} products.`);

  // Enrich products with options and variants for testing
  const products = await db.collection('products').find({}).toArray();
  let enrichedProductsCount = 0;
  for (const product of products) {
    const title = product.title || '';
    const update: any = {};

    if (title.includes('iPhone 15 Pro Max') && (!product.options || product.options.length === 0)) {
      update.discount_price = 14500000;
      update.viewsCount = 245;
      update.options = [
        { name: 'Color', values: ['Silver', 'Black'] }
      ];
      update.variants = [
        { price: 15400000, discount_price: 14500000, inStock: true, attributes: { Color: 'Silver' } },
        { price: 15400000, discount_price: 14500000, inStock: true, attributes: { Color: 'Black' } }
      ];
    } else if (title.includes('Samsung Galaxy S24 Ultra') && !product.discount_price) {
      update.discount_price = 13900000;
      update.viewsCount = 189;
      update.options = [
        { name: 'Color', values: ['Black', 'Gray'] }
      ];
      update.variants = [
        { price: 14800000, discount_price: 13900000, inStock: true, attributes: { Color: 'Black' } },
        { price: 14800000, discount_price: 13900000, inStock: true, attributes: { Color: 'Gray' } }
      ];
    } else if (title.includes('Honor X9b')) {
      update.inStock = false;
      update.viewsCount = 95;
    } else if (title.includes('Sony WH-1000XM5') && !product.discount_price) {
      update.discount_price = 4500000;
      update.viewsCount = 320;
    }

    if (Object.keys(update).length > 0) {
      await db.collection('products').updateOne({ _id: product._id }, { $set: update });
      enrichedProductsCount++;
    }
  }
  console.log(`Enriched ${enrichedProductsCount} products with custom options/variants/discounts.`);

  console.log('--- DATABASE MIGRATION & ENRICHMENT COMPLETED SUCCESSFULLY ---');
  await mongoose.disconnect();
}

run().catch(err => {
  console.error('Migration failed with error:', err);
  process.exit(1);
});
