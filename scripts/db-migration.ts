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

  // 3. Products migration (discount_price, inStock, viewsCount, options, variants, cost_price, hasVariantPricing)
  console.log('Migrating Products: setting default values...');
  const productsRes = await db.collection('products').updateMany(
    { inStock: { $exists: false } },
    {
      $set: {
        inStock: true,
        discount_price: 0,
        cost_price: 0,
        hasVariantPricing: false,
        viewsCount: 0,
        options: [],
        variants: []
      }
    }
  );
  console.log(`Set default fields on ${productsRes.modifiedCount} products.`);

  // Ensure all products have cost_price and hasVariantPricing fields
  await db.collection('products').updateMany(
    { cost_price: { $exists: false } },
    { $set: { cost_price: 0 } }
  );
  await db.collection('products').updateMany(
    { hasVariantPricing: { $exists: false } },
    { $set: { hasVariantPricing: false } }
  );

  // Enrich products with options and variants for testing
  const products = await db.collection('products').find({}).toArray();
  let enrichedProductsCount = 0;
  for (const product of products) {
    const title = product.title || '';
    const update: any = {};

    if (title.includes('iPhone 15 Pro Max')) {
      update.price = 14000000;
      update.discount_price = 13000000;
      update.cost_price = 11500000;
      update.hasVariantPricing = true;
      update.viewsCount = 245;
      update.options = [
        { name: 'Color', values: ['Silver', 'Black'] },
        { name: 'Memory', values: ['128GB', '256GB'] },
        { name: 'Material', values: ['Titanium', 'Aluminum'] }
      ];
      update.variants = [
        { price: 14000000, discount_price: 13000000, cost_price: 11500000, inStock: true, attributes: { Color: 'Silver', Memory: '128GB', Material: 'Titanium' } },
        { price: 14500000, discount_price: 13500000, cost_price: 12000000, inStock: true, attributes: { Color: 'Black', Memory: '128GB', Material: 'Titanium' } },
        { price: 15400000, discount_price: 14500000, cost_price: 13000000, inStock: true, attributes: { Color: 'Silver', Memory: '256GB', Material: 'Titanium' } },
        { price: 16000000, discount_price: 15000000, cost_price: 13500000, inStock: true, attributes: { Color: 'Black', Memory: '256GB', Material: 'Titanium' } },
        { price: 16500000, discount_price: 15500000, cost_price: 14000000, inStock: true, attributes: { Color: 'Silver', Memory: '128GB', Material: 'Aluminum' } },
        { price: 17000000, discount_price: 16000000, cost_price: 14500000, inStock: true, attributes: { Color: 'Black', Memory: '128GB', Material: 'Aluminum' } },
        { price: 18200000, discount_price: 17200000, cost_price: 15500000, inStock: true, attributes: { Color: 'Silver', Memory: '256GB', Material: 'Aluminum' } },
        { price: 19000000, discount_price: 18000000, cost_price: 16000000, inStock: true, attributes: { Color: 'Black', Memory: '256GB', Material: 'Aluminum' } }
      ];
    } else if (title.includes('Samsung Galaxy S24 Ultra')) {
      update.price = 14800000;
      update.discount_price = 13900000;
      update.cost_price = 12000000;
      update.hasVariantPricing = true;
      update.viewsCount = 189;
      update.options = [
        { name: 'Color', values: ['Black', 'Gray'] },
        { name: 'Memory', values: ['256GB', '512GB'] }
      ];
      update.variants = [
        { price: 14800000, discount_price: 13900000, cost_price: 12000000, inStock: true, attributes: { Color: 'Black', Memory: '256GB' } },
        { price: 15000000, discount_price: 14100000, cost_price: 12200000, inStock: true, attributes: { Color: 'Gray', Memory: '256GB' } },
        { price: 16800000, discount_price: 15900000, cost_price: 14000000, inStock: true, attributes: { Color: 'Black', Memory: '512GB' } },
        { price: 17000000, discount_price: 16100000, cost_price: 14200000, inStock: true, attributes: { Color: 'Gray', Memory: '512GB' } }
      ];
    } else if (title.includes('MacBook Pro M3')) {
      update.price = 24000000;
      update.discount_price = 23000000;
      update.cost_price = 20000000;
      update.hasVariantPricing = true;
      update.options = [
        { name: 'RAM', values: ['8GB', '16GB'] },
        { name: 'SSD', values: ['512GB', '1TB'] }
      ];
      update.variants = [
        { price: 24000000, discount_price: 23000000, cost_price: 20000000, inStock: true, attributes: { RAM: '8GB', SSD: '512GB' } },
        { price: 26500000, discount_price: 25500000, cost_price: 22000000, inStock: true, attributes: { RAM: '16GB', SSD: '512GB' } },
        { price: 28000000, discount_price: 27000000, cost_price: 23500000, inStock: true, attributes: { RAM: '8GB', SSD: '1TB' } },
        { price: 30500000, discount_price: 29500000, cost_price: 25500000, inStock: true, attributes: { RAM: '16GB', SSD: '1TB' } }
      ];
    } else if (title.includes('ASUS TUF Gaming A15')) {
      update.price = 11500000;
      update.discount_price = 11000000;
      update.cost_price = 9500000;
      update.hasVariantPricing = true;
      update.options = [
        { name: 'RAM', values: ['16GB', '32GB'] },
        { name: 'GPU', values: ['RTX 4050', 'RTX 4060'] }
      ];
      update.variants = [
        { price: 11500000, discount_price: 11000000, cost_price: 9500000, inStock: true, attributes: { RAM: '16GB', GPU: 'RTX 4050' } },
        { price: 12800000, discount_price: 12200000, cost_price: 10500000, inStock: true, attributes: { RAM: '32GB', GPU: 'RTX 4050' } },
        { price: 13500000, discount_price: 12900000, cost_price: 11200000, inStock: true, attributes: { RAM: '16GB', GPU: 'RTX 4060' } },
        { price: 14800000, discount_price: 14100000, cost_price: 12200000, inStock: true, attributes: { RAM: '32GB', GPU: 'RTX 4060' } }
      ];
    } else if (title.includes('Apple Watch Series 9')) {
      update.price = 5200000;
      update.discount_price = 4900000;
      update.cost_price = 4200000;
      update.hasVariantPricing = true;
      update.options = [
        { name: 'Size', values: ['41mm', '45mm'] },
        { name: 'Connectivity', values: ['GPS', 'Cellular'] }
      ];
      update.variants = [
        { price: 5200000, discount_price: 4900000, cost_price: 4200000, inStock: true, attributes: { Size: '41mm', Connectivity: 'GPS' } },
        { price: 5800000, discount_price: 5500000, cost_price: 4800000, inStock: true, attributes: { Size: '45mm', Connectivity: 'GPS' } },
        { price: 6500000, discount_price: 6100000, cost_price: 5400000, inStock: true, attributes: { Size: '41mm', Connectivity: 'Cellular' } },
        { price: 7100000, discount_price: 6700000, cost_price: 5900000, inStock: true, attributes: { Size: '45mm', Connectivity: 'Cellular' } }
      ];
    } else if (title.includes('LG Muzlatgich Smart')) {
      update.price = 12000000;
      update.discount_price = 11500000;
      update.cost_price = 9600000;
      update.hasVariantPricing = true;
      update.options = [
        { name: 'Color', values: ['Black', 'Silver'] },
        { name: 'Capacity', values: ['340L', '400L'] }
      ];
      update.variants = [
        { price: 12500000, discount_price: 11900000, cost_price: 10000000, inStock: true, attributes: { Color: 'Black', Capacity: '340L' } },
        { price: 12000000, discount_price: 11500000, cost_price: 9600000, inStock: true, attributes: { Color: 'Silver', Capacity: '340L' } },
        { price: 14500000, discount_price: 13900000, cost_price: 11800000, inStock: true, attributes: { Color: 'Black', Capacity: '400L' } },
        { price: 14000000, discount_price: 13400000, cost_price: 11400000, inStock: true, attributes: { Color: 'Silver', Capacity: '400L' } }
      ];
    } else if (title.includes('Sony WH-1000XM5')) {
      update.price = 4900000;
      update.discount_price = 4500000;
      update.cost_price = 3800000;
      update.hasVariantPricing = true;
      update.options = [
        { name: 'Color', values: ['Black', 'Silver'] }
      ];
      update.variants = [
        { price: 4900000, discount_price: 4500000, cost_price: 3800000, inStock: true, attributes: { Color: 'Black' } },
        { price: 5100000, discount_price: 4700000, cost_price: 4000000, inStock: true, attributes: { Color: 'Silver' } }
      ];
    } else if (title.includes('HP Victus 15')) {
      update.price = 9800000;
      update.discount_price = 9300000;
      update.cost_price = 8000000;
      update.hasVariantPricing = true;
      update.options = [
        { name: 'Storage', values: ['512GB', '1TB'] }
      ];
      update.variants = [
        { price: 9800000, discount_price: 9300000, cost_price: 8000000, inStock: true, attributes: { Storage: '512GB' } },
        { price: 10800000, discount_price: 10200000, cost_price: 8800000, inStock: true, attributes: { Storage: '1TB' } }
      ];
    } else if (title.includes('iPhone 15') && !title.includes('Pro Max')) {
      update.price = 11200000;
      update.discount_price = 10500000;
      update.cost_price = 9000000;
      update.hasVariantPricing = false;
      update.viewsCount = 120;
      update.options = [
        { name: 'Color', values: ['Blue', 'Black'] }
      ];
      update.variants = [
        { inStock: true, attributes: { Color: 'Blue' } },
        { inStock: true, attributes: { Color: 'Black' } }
      ];
    } else if (title.includes('Redmi Note 13 Pro')) {
      update.price = 3600000;
      update.discount_price = 0;
      update.cost_price = 3000000;
      update.hasVariantPricing = false;
      update.viewsCount = 88;
      update.options = [
        { name: 'Color', values: ['Black', 'Blue'] }
      ];
      update.variants = [
        { inStock: true, attributes: { Color: 'Black' } },
        { inStock: true, attributes: { Color: 'Blue' } }
      ];
    } else if (title.includes('MacBook Air M2')) {
      update.price = 13500000;
      update.discount_price = 12900000;
      update.cost_price = 11000000;
      update.hasVariantPricing = false;
      update.viewsCount = 195;
      update.options = [
        { name: 'Color', values: ['Midnight', 'Space Gray'] }
      ];
      update.variants = [
        { inStock: true, attributes: { Color: 'Midnight' } },
        { inStock: true, attributes: { Color: 'Space Gray' } }
      ];
    } else if (title.includes('Lenovo IdeaPad 3')) {
      update.price = 5200000;
      update.discount_price = 0;
      update.cost_price = 4200000;
      update.hasVariantPricing = false;
      update.viewsCount = 110;
      update.options = [
        { name: 'Color', values: ['Grey', 'Blue'] }
      ];
      update.variants = [
        { inStock: true, attributes: { Color: 'Grey' } },
        { inStock: true, attributes: { Color: 'Blue' } }
      ];
    } else if (title.includes('Apple AirPods 3')) {
      update.price = 2400000;
      update.discount_price = 2200000;
      update.cost_price = 1800000;
      update.hasVariantPricing = false;
      update.viewsCount = 140;
      update.options = [
        { name: 'Charging Case', values: ['MagSafe', 'Lightning'] }
      ];
      update.variants = [
        { inStock: true, attributes: { 'Charging Case': 'MagSafe' } },
        { inStock: true, attributes: { 'Charging Case': 'Lightning' } }
      ];
    } else if (title.includes('JBL Charge 5')) {
      update.price = 1800000;
      update.discount_price = 0;
      update.cost_price = 1400000;
      update.hasVariantPricing = false;
      update.viewsCount = 98;
      update.options = [
        { name: 'Color', values: ['Black', 'Blue', 'Red'] }
      ];
      update.variants = [
        { inStock: true, attributes: { Color: 'Black' } },
        { inStock: true, attributes: { Color: 'Blue' } },
        { inStock: true, attributes: { Color: 'Red' } }
      ];
    } else if (title.includes('Artel Konditsioner 12')) {
      update.price = 4500000;
      update.discount_price = 0;
      update.cost_price = 3600000;
      update.hasVariantPricing = false;
      update.viewsCount = 75;
      update.options = [
        { name: 'Color', values: ['White', 'Silver'] }
      ];
      update.variants = [
        { inStock: true, attributes: { Color: 'White' } },
        { inStock: true, attributes: { Color: 'Silver' } }
      ];
    } else if (title.includes('Samsung Galaxy Watch 6')) {
      update.price = 3900000;
      update.discount_price = 3500000;
      update.cost_price = 3100000;
      update.hasVariantPricing = false;
      update.viewsCount = 135;
      update.options = [
        { name: 'Color', values: ['Graphite', 'Silver'] }
      ];
      update.variants = [
        { inStock: true, attributes: { Color: 'Graphite' } },
        { inStock: true, attributes: { Color: 'Silver' } }
      ];
    } else if (
      title.includes('Honor X9b') ||
      title.includes('Xiaomi Mi 20W Powerbank') ||
      title.includes('Samsung Kir yuvish mashinasi') ||
      title.includes('Redmi Watch 4') ||
      title.includes('Xiaomi Mi Router 4C') ||
      title.includes('JBL Go 3') ||
      title.includes('Apple 20W USB-C Power') ||
      title.includes('Samsung 25W Fast')
    ) {
      update.hasVariantPricing = false;
      update.options = [];
      update.variants = [];
      if (title.includes('Honor X9b')) {
        update.price = 3800000;
        update.discount_price = 0;
        update.cost_price = 3000000;
      } else if (title.includes('Xiaomi Mi 20W Powerbank')) {
        update.price = 350000;
        update.discount_price = 320000;
        update.cost_price = 250000;
      } else if (title.includes('Samsung Kir yuvish mashinasi')) {
        update.price = 6800000;
        update.discount_price = 6400000;
        update.cost_price = 5500000;
      } else if (title.includes('Redmi Watch 4')) {
        update.price = 1100000;
        update.discount_price = 990000;
        update.cost_price = 850000;
      } else if (title.includes('Xiaomi Mi Router 4C')) {
        update.price = 250000;
        update.discount_price = 0;
        update.cost_price = 180000;
      } else if (title.includes('JBL Go 3')) {
        update.price = 450000;
        update.discount_price = 390000;
        update.cost_price = 300000;
      } else if (title.includes('Apple 20W USB-C Power')) {
        update.price = 300000;
        update.discount_price = 280000;
        update.cost_price = 210000;
      } else if (title.includes('Samsung 25W Fast')) {
        update.price = 280000;
        update.discount_price = 0;
        update.cost_price = 190000;
      }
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
