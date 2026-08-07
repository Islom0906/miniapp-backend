import mongoose from 'mongoose';
import * as dotenv from 'dotenv';

dotenv.config();

const ProductSchema = new mongoose.Schema({
  title: String,
  price: Number,
  imageId: mongoose.Schema.Types.ObjectId,
  imageIds: [mongoose.Schema.Types.ObjectId]
}, { strict: false });

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';
  await mongoose.connect(uri);
  const Product = mongoose.model('Product', ProductSchema, 'products');

  const products = await Product.find({});
  console.log(`Found ${products.length} products:`);
  products.forEach(p => {
    console.log(`- ID: ${p._id}, Title: "${p.title}", imageId (legacy): ${p.imageId || 'None'}, imageIds: [${p.imageIds?.join(', ') || ''}]`);
  });

  await mongoose.disconnect();
}

run().catch(console.error);
