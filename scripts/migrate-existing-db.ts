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
        cost_price: 0,
        hasVariantPricing: false,
        viewsCount: 0,
        options: [],
        variants: []
      }
    }
  );
  console.log(`Products updated (with defaults): ${productsRes.modifiedCount}`);

  // Ensure all products have cost_price and hasVariantPricing fields
  await db.collection('products').updateMany(
    { cost_price: { $exists: false } },
    { $set: { cost_price: 0 } }
  );
  await db.collection('products').updateMany(
    { hasVariantPricing: { $exists: false } },
    { $set: { hasVariantPricing: false } }
  );

  // Let's find specific products (like iPhone 15 Pro Max, Samsung Galaxy S24 Ultra, Honor X9b) and enrich them with variants
  const products = await db.collection('products').find({}).toArray();
  let updatedProductsCount = 0;
  for (const product of products) {
    const title = product.title || '';
    const updateFields: any = {};

    if (title.includes('iPhone 15 Pro Max')) {
      updateFields.price = 14000000;
      updateFields.discount_price = 13000000;
      updateFields.cost_price = 11500000;
      updateFields.hasVariantPricing = true;
      updateFields.viewsCount = 245;
      updateFields.options = [
        { name: 'Color', values: ['Silver', 'Black'] },
        { name: 'Memory', values: ['128GB', '256GB'] },
        { name: 'Material', values: ['Titanium', 'Aluminum'] }
      ];
      updateFields.variants = [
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
      updateFields.price = 14800000;
      updateFields.discount_price = 13900000;
      updateFields.cost_price = 12000000;
      updateFields.hasVariantPricing = true;
      updateFields.viewsCount = 189;
      updateFields.options = [
        { name: 'Color', values: ['Black', 'Gray'] },
        { name: 'Memory', values: ['256GB', '512GB'] }
      ];
      updateFields.variants = [
        { price: 14800000, discount_price: 13900000, cost_price: 12000000, inStock: true, attributes: { Color: 'Black', Memory: '256GB' } },
        { price: 15000000, discount_price: 14100000, cost_price: 12200000, inStock: true, attributes: { Color: 'Gray', Memory: '256GB' } },
        { price: 16800000, discount_price: 15900000, cost_price: 14000000, inStock: true, attributes: { Color: 'Black', Memory: '512GB' } },
        { price: 17000000, discount_price: 16100000, cost_price: 14200000, inStock: true, attributes: { Color: 'Gray', Memory: '512GB' } }
      ];
    } else if (title.includes('MacBook Pro M3')) {
      updateFields.price = 24000000;
      updateFields.discount_price = 23000000;
      updateFields.cost_price = 20000000;
      updateFields.hasVariantPricing = true;
      updateFields.viewsCount = 310;
      updateFields.options = [
        { name: 'RAM', values: ['8GB', '16GB'] },
        { name: 'SSD', values: ['512GB', '1TB'] }
      ];
      updateFields.variants = [
        { price: 24000000, discount_price: 23000000, cost_price: 20000000, inStock: true, attributes: { RAM: '8GB', SSD: '512GB' } },
        { price: 26500000, discount_price: 25500000, cost_price: 22000000, inStock: true, attributes: { RAM: '16GB', SSD: '512GB' } },
        { price: 28000000, discount_price: 27000000, cost_price: 23500000, inStock: true, attributes: { RAM: '8GB', SSD: '1TB' } },
        { price: 30500000, discount_price: 29500000, cost_price: 25500000, inStock: true, attributes: { RAM: '16GB', SSD: '1TB' } }
      ];
    } else if (title.includes('ASUS TUF Gaming A15')) {
      updateFields.price = 11500000;
      updateFields.discount_price = 11000000;
      updateFields.cost_price = 9500000;
      updateFields.hasVariantPricing = true;
      updateFields.viewsCount = 154;
      updateFields.options = [
        { name: 'RAM', values: ['16GB', '32GB'] },
        { name: 'GPU', values: ['RTX 4050', 'RTX 4060'] }
      ];
      updateFields.variants = [
        { price: 11500000, discount_price: 11000000, cost_price: 9500000, inStock: true, attributes: { RAM: '16GB', GPU: 'RTX 4050' } },
        { price: 12800000, discount_price: 12200000, cost_price: 10500000, inStock: true, attributes: { RAM: '32GB', GPU: 'RTX 4050' } },
        { price: 13500000, discount_price: 12900000, cost_price: 11200000, inStock: true, attributes: { RAM: '16GB', GPU: 'RTX 4060' } },
        { price: 14800000, discount_price: 14100000, cost_price: 12200000, inStock: true, attributes: { RAM: '32GB', GPU: 'RTX 4060' } }
      ];
    } else if (title.includes('Apple Watch Series 9')) {
      updateFields.price = 5200000;
      updateFields.discount_price = 4900000;
      updateFields.cost_price = 4200000;
      updateFields.hasVariantPricing = true;
      updateFields.viewsCount = 220;
      updateFields.options = [
        { name: 'Size', values: ['41mm', '45mm'] },
        { name: 'Connectivity', values: ['GPS', 'Cellular'] }
      ];
      updateFields.variants = [
        { price: 5200000, discount_price: 4900000, cost_price: 4200000, inStock: true, attributes: { Size: '41mm', Connectivity: 'GPS' } },
        { price: 5800000, discount_price: 5500000, cost_price: 4800000, inStock: true, attributes: { Size: '45mm', Connectivity: 'GPS' } },
        { price: 6500000, discount_price: 6100000, cost_price: 5400000, inStock: true, attributes: { Size: '41mm', Connectivity: 'Cellular' } },
        { price: 7100000, discount_price: 6700000, cost_price: 5900000, inStock: true, attributes: { Size: '45mm', Connectivity: 'Cellular' } }
      ];
    } else if (title.includes('LG Muzlatgich Smart')) {
      updateFields.price = 12000000;
      updateFields.discount_price = 11500000;
      updateFields.cost_price = 9600000;
      updateFields.hasVariantPricing = true;
      updateFields.viewsCount = 165;
      updateFields.options = [
        { name: 'Color', values: ['Black', 'Silver'] },
        { name: 'Capacity', values: ['340L', '400L'] }
      ];
      updateFields.variants = [
        { price: 12500000, discount_price: 11900000, cost_price: 10000000, inStock: true, attributes: { Color: 'Black', Capacity: '340L' } },
        { price: 12000000, discount_price: 11500000, cost_price: 9600000, inStock: true, attributes: { Color: 'Silver', Capacity: '340L' } },
        { price: 14500000, discount_price: 13900000, cost_price: 11800000, inStock: true, attributes: { Color: 'Black', Capacity: '400L' } },
        { price: 14000000, discount_price: 13400000, cost_price: 11400000, inStock: true, attributes: { Color: 'Silver', Capacity: '400L' } }
      ];
    } else if (title.includes('Sony WH-1000XM5')) {
      updateFields.price = 4900000;
      updateFields.discount_price = 4500000;
      updateFields.cost_price = 3800000;
      updateFields.hasVariantPricing = true;
      updateFields.viewsCount = 320;
      updateFields.options = [
        { name: 'Color', values: ['Black', 'Silver'] }
      ];
      updateFields.variants = [
        { price: 4900000, discount_price: 4500000, cost_price: 3800000, inStock: true, attributes: { Color: 'Black' } },
        { price: 5100000, discount_price: 4700000, cost_price: 4000000, inStock: true, attributes: { Color: 'Silver' } }
      ];
    } else if (title.includes('HP Victus 15')) {
      updateFields.price = 9800000;
      updateFields.discount_price = 9300000;
      updateFields.cost_price = 8000000;
      updateFields.hasVariantPricing = true;
      updateFields.viewsCount = 145;
      updateFields.options = [
        { name: 'Storage', values: ['512GB', '1TB'] }
      ];
      updateFields.variants = [
        { price: 9800000, discount_price: 9300000, cost_price: 8000000, inStock: true, attributes: { Storage: '512GB' } },
        { price: 10800000, discount_price: 10200000, cost_price: 8800000, inStock: true, attributes: { Storage: '1TB' } }
      ];
    } else if (title.includes('iPhone 15') && !title.includes('Pro Max')) {
      updateFields.price = 11200000;
      updateFields.discount_price = 10500000;
      updateFields.cost_price = 9000000;
      updateFields.hasVariantPricing = false;
      updateFields.viewsCount = 120;
      updateFields.options = [
        { name: 'Color', values: ['Blue', 'Black'] }
      ];
      updateFields.variants = [
        { inStock: true, attributes: { Color: 'Blue' } },
        { inStock: true, attributes: { Color: 'Black' } }
      ];
    } else if (title.includes('Redmi Note 13 Pro')) {
      updateFields.price = 3600000;
      updateFields.discount_price = 0;
      updateFields.cost_price = 3000000;
      updateFields.hasVariantPricing = false;
      updateFields.viewsCount = 88;
      updateFields.options = [
        { name: 'Color', values: ['Black', 'Blue'] }
      ];
      updateFields.variants = [
        { inStock: true, attributes: { Color: 'Black' } },
        { inStock: true, attributes: { Color: 'Blue' } }
      ];
    } else if (title.includes('MacBook Air M2')) {
      updateFields.price = 13500000;
      updateFields.discount_price = 12900000;
      updateFields.cost_price = 11000000;
      updateFields.hasVariantPricing = false;
      updateFields.viewsCount = 195;
      updateFields.options = [
        { name: 'Color', values: ['Midnight', 'Space Gray'] }
      ];
      updateFields.variants = [
        { inStock: true, attributes: { Color: 'Midnight' } },
        { inStock: true, attributes: { Color: 'Space Gray' } }
      ];
    } else if (title.includes('Lenovo IdeaPad 3')) {
      updateFields.price = 5200000;
      updateFields.discount_price = 0;
      updateFields.cost_price = 4200000;
      updateFields.hasVariantPricing = false;
      updateFields.viewsCount = 110;
      updateFields.options = [
        { name: 'Color', values: ['Grey', 'Blue'] }
      ];
      updateFields.variants = [
        { inStock: true, attributes: { Color: 'Grey' } },
        { inStock: true, attributes: { Color: 'Blue' } }
      ];
    } else if (title.includes('Apple AirPods 3')) {
      updateFields.price = 2400000;
      updateFields.discount_price = 2200000;
      updateFields.cost_price = 1800000;
      updateFields.hasVariantPricing = false;
      updateFields.viewsCount = 140;
      updateFields.options = [
        { name: 'Charging Case', values: ['MagSafe', 'Lightning'] }
      ];
      updateFields.variants = [
        { inStock: true, attributes: { 'Charging Case': 'MagSafe' } },
        { inStock: true, attributes: { 'Charging Case': 'Lightning' } }
      ];
    } else if (title.includes('JBL Charge 5')) {
      updateFields.price = 1800000;
      updateFields.discount_price = 0;
      updateFields.cost_price = 1400000;
      updateFields.hasVariantPricing = false;
      updateFields.viewsCount = 98;
      updateFields.options = [
        { name: 'Color', values: ['Black', 'Blue', 'Red'] }
      ];
      updateFields.variants = [
        { inStock: true, attributes: { Color: 'Black' } },
        { inStock: true, attributes: { Color: 'Blue' } },
        { inStock: true, attributes: { Color: 'Red' } }
      ];
    } else if (title.includes('Artel Konditsioner 12')) {
      updateFields.price = 4500000;
      updateFields.discount_price = 0;
      updateFields.cost_price = 3600000;
      updateFields.hasVariantPricing = false;
      updateFields.viewsCount = 75;
      updateFields.options = [
        { name: 'Color', values: ['White', 'Silver'] }
      ];
      updateFields.variants = [
        { inStock: true, attributes: { Color: 'White' } },
        { inStock: true, attributes: { Color: 'Silver' } }
      ];
    } else if (title.includes('Samsung Galaxy Watch 6')) {
      updateFields.price = 3900000;
      updateFields.discount_price = 3500000;
      updateFields.cost_price = 3100000;
      updateFields.hasVariantPricing = false;
      updateFields.viewsCount = 135;
      updateFields.options = [
        { name: 'Color', values: ['Graphite', 'Silver'] }
      ];
      updateFields.variants = [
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
      updateFields.hasVariantPricing = false;
      updateFields.options = [];
      updateFields.variants = [];
      if (title.includes('Honor X9b')) {
        updateFields.price = 3800000;
        updateFields.discount_price = 0;
        updateFields.cost_price = 3000000;
      } else if (title.includes('Xiaomi Mi 20W Powerbank')) {
        updateFields.price = 350000;
        updateFields.discount_price = 320000;
        updateFields.cost_price = 250000;
      } else if (title.includes('Samsung Kir yuvish mashinasi')) {
        updateFields.price = 6800000;
        updateFields.discount_price = 6400000;
        updateFields.cost_price = 5500000;
      } else if (title.includes('Redmi Watch 4')) {
        updateFields.price = 1100000;
        updateFields.discount_price = 990000;
        updateFields.cost_price = 850000;
      } else if (title.includes('Xiaomi Mi Router 4C')) {
        updateFields.price = 250000;
        updateFields.discount_price = 0;
        updateFields.cost_price = 180000;
      } else if (title.includes('JBL Go 3')) {
        updateFields.price = 450000;
        updateFields.discount_price = 390000;
        updateFields.cost_price = 300000;
      } else if (title.includes('Apple 20W USB-C Power')) {
        updateFields.price = 300000;
        updateFields.discount_price = 280000;
        updateFields.cost_price = 210000;
      } else if (title.includes('Samsung 25W Fast')) {
        updateFields.price = 280000;
        updateFields.discount_price = 0;
        updateFields.cost_price = 190000;
      }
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
