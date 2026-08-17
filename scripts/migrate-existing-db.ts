import mongoose from 'mongoose';
import * as dotenv from 'dotenv';

dotenv.config();

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';

async function migrate() {
  console.log(`Connecting to MongoDB at: ${uri}`);
  await mongoose.connect(uri);
  console.log('Connected to MongoDB.');

  const db = mongoose.connection.db;

  // 1. Update Clients
  console.log('Migrating Clients: setting lat/lng to null if they do not exist...');
  const clientsRes = await db.collection('clients').updateMany(
    { lat: { $exists: false } },
    { $set: { lat: null, lng: null } }
  );
  console.log(`Clients updated: ${clientsRes.modifiedCount}`);

  // 2. Update Orders
  console.log('Migrating Orders: setting default fields if they do not exist...');
  const ordersRes = await db.collection('orders').updateMany(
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
  console.log(`Orders updated (with defaults): ${ordersRes.modifiedCount}`);

  // Let's add some mock comments/addresses/coordinates to some of the existing orders so they look nice in their test panel!
  const orders = await db.collection('orders').find({}).toArray();
  let updatedOrdersCount = 0;
  for (let i = 0; i < orders.length; i++) {
    const order = orders[i];
    const updateFields: any = {};
    
    // Add mock comments to some orders to test display
    if (!order.comment) {
      if (i % 3 === 0) {
        updateFields.comment = 'Домофон 12. Пожалуйста, позвоните за 15 минут.';
      } else if (i % 3 === 1) {
        updateFields.comment = 'Оставить у консьержа на ресепшене';
      }
    }
    
    // Add mock deliveryType
    if (!order.deliveryType) {
      updateFields.deliveryType = i % 4 === 3 ? 'PICKUP' : 'DELIVERY';
    }

    // Add mock address and coordinates
    if (!order.address && updateFields.deliveryType !== 'PICKUP') {
      if (i % 3 === 0) {
        updateFields.address = 'Toshkent sh., Chilonzor tumani, 9-daha, 12-uy';
        updateFields.lat = 41.282512;
        updateFields.lng = 69.213854;
      } else if (i % 3 === 1) {
        updateFields.address = 'Toshkent sh., Yunusobod tumani, 11-daha, 4-uy';
        updateFields.lat = 41.361921;
        updateFields.lng = 69.289412;
      } else {
        updateFields.address = 'Toshkent sh., Olmazor tumani, Qoraqamish, 24-uy';
        updateFields.lat = 41.352481;
        updateFields.lng = 69.218521;
      }
    } else if (updateFields.deliveryType === 'PICKUP') {
      updateFields.address = null;
      updateFields.lat = null;
      updateFields.lng = null;
    }

    if (Object.keys(updateFields).length > 0) {
      await db.collection('orders').updateOne({ _id: order._id }, { $set: updateFields });
      updatedOrdersCount++;
    }
  }
  console.log(`Orders enriched with test coordinates/comments: ${updatedOrdersCount}`);

  // 3. Update Products
  console.log('Migrating Products: setting default fields...');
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
  console.log(`Products updated (with defaults): ${productsRes.modifiedCount}`);

  // Let's find specific products (like iPhone 15 Pro Max, Samsung Galaxy S24 Ultra, Honor X9b) and enrich them with variants
  const products = await db.collection('products').find({}).toArray();
  let updatedProductsCount = 0;
  for (const product of products) {
    const title = product.title || '';
    const updateFields: any = {};

    if (title.includes('iPhone 15 Pro Max')) {
      updateFields.discount_price = 14500000;
      updateFields.viewsCount = 245;
      updateFields.options = [
        { name: 'Color', values: ['Silver', 'Black'] }
      ];
      updateFields.variants = [
        { price: 15400000, discount_price: 14500000, inStock: true, attributes: { Color: 'Silver' } },
        { price: 15400000, discount_price: 14500000, inStock: true, attributes: { Color: 'Black' } }
      ];
    } else if (title.includes('iPhone 15') && !title.includes('Pro Max')) {
      updateFields.discount_price = 10500000;
      updateFields.viewsCount = 120;
    } else if (title.includes('Samsung Galaxy S24 Ultra') || title.includes('S24 Ultra')) {
      updateFields.discount_price = 13900000;
      updateFields.viewsCount = 189;
    } else if (title.includes('Honor X9b') || title.includes('X9b')) {
      updateFields.inStock = false;
      updateFields.viewsCount = 95;
    } else if (title.includes('Sony WH-1000XM5')) {
      updateFields.discount_price = 4500000;
      updateFields.viewsCount = 320;
    }

    if (Object.keys(updateFields).length > 0) {
      await db.collection('products').updateOne({ _id: product._id }, { $set: updateFields });
      updatedProductsCount++;
    }
  }
  console.log(`Products enriched with discount prices/variants/options: ${updatedProductsCount}`);

  console.log('Database migration successfully completed!');
  await mongoose.disconnect();
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
