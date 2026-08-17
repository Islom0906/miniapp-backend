import mongoose from 'mongoose';
import * as dotenv from 'dotenv';

dotenv.config();

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';

const mockLocations = [
  {
    address: 'Toshkent sh., Chilonzor tumani, 9-daha, 12-uy',
    lat: 41.282512,
    lng: 69.213854,
    comment: 'Домофон 12. Пожалуйста, позвоните за 15 минут.'
  },
  {
    address: 'Toshkent sh., Yunusobod tumani, 11-daha, 4-uy',
    lat: 41.361921,
    lng: 69.289412,
    comment: 'Пожалуйста, оставьте заказ у двери.'
  },
  {
    address: 'Toshkent sh., Olmazor tumani, Qoraqamish, 24-uy',
    lat: 41.352481,
    lng: 69.218521,
    comment: 'Доставка после 18:00.'
  },
  {
    address: 'Toshkent sh., Yakkasaroy tumani, Bobur ko\'chasi, 15-uy',
    lat: 41.295241,
    lng: 69.254124,
    comment: 'Позвоните по прибытии.'
  }
];

async function run() {
  console.log(`Connecting to: ${uri}`);
  await mongoose.connect(uri);
  console.log('Connected.');

  const db = mongoose.connection.db;
  const orders = await db.collection('orders').find({}).toArray();

  console.log(`Updating ${orders.length} orders in the database...`);
  
  for (let i = 0; i < orders.length; i++) {
    const order = orders[i];
    const mock = mockLocations[i % mockLocations.length];
    
    // Force set deliveryType to DELIVERY, and set mock address, lat, lng, and comment
    await db.collection('orders').updateOne(
      { _id: order._id },
      {
        $set: {
          deliveryType: 'DELIVERY',
          address: mock.address,
          lat: mock.lat,
          lng: mock.lng,
          comment: mock.comment
        },
        $unset: {
          latitude: '',
          longitude: ''
        }
      }
    );
  }

  console.log('Successfully force-updated all existing orders with mock addresses and Leaflet coordinates!');
  await mongoose.disconnect();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
