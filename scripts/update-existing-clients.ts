import mongoose from 'mongoose';
import * as dotenv from 'dotenv';

dotenv.config();

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';

const mockClientData = [
  {
    fullName: 'Ali Valiyev',
    address: 'Toshkent sh., Chilonzor tumani, 9-daha, 12-uy',
    lat: 41.282512,
    lng: 69.213854,
  },
  {
    fullName: 'Madina Karimova',
    address: 'Toshkent sh., Yunusobod tumani, 11-daha, 4-uy',
    lat: 41.361921,
    lng: 69.289412,
  },
  {
    fullName: 'Dilshod Rahimov',
    address: 'Toshkent sh., Olmazor tumani, Qoraqamish, 24-uy',
    lat: 41.352481,
    lng: 69.218521,
  },
  {
    fullName: 'Jamshid Qodirov',
    address: 'Toshkent sh., Yakkasaroy tumani, Bobur ko\'chasi, 15-uy',
    lat: 41.295241,
    lng: 69.254124,
  }
];

async function updateClients() {
  console.log(`Connecting to MongoDB at: ${uri}`);
  await mongoose.connect(uri);
  console.log('Connected to MongoDB.');

  const db = mongoose.connection.db;
  const clients = await db.collection('clients').find({}).toArray();
  
  let updatedCount = 0;
  for (let i = 0; i < clients.length; i++) {
    const client = clients[i];
    const mock = mockClientData[i % mockClientData.length];
    
    const updateFields: any = {};
    if (!client.fullName) {
      updateFields.fullName = mock.fullName;
    }
    if (!client.address || client.address === 'null') {
      updateFields.address = mock.address;
    }
    if (client.lat === undefined || client.lat === null) {
      updateFields.lat = mock.lat;
    }
    if (client.lng === undefined || client.lng === null) {
      updateFields.lng = mock.lng;
    }

    if (Object.keys(updateFields).length > 0) {
      await db.collection('clients').updateOne({ _id: client._id }, { $set: updateFields });
      updatedCount++;
    }
  }

  console.log(`Successfully updated ${updatedCount} client documents with mock addresses and coordinates!`);
  await mongoose.disconnect();
}

updateClients().catch(err => {
  console.error(err);
  process.exit(1);
});
