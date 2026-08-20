import mongoose from 'mongoose';
import * as dotenv from 'dotenv';

dotenv.config();

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';

async function run() {
  console.log(`Connecting to MongoDB at: ${uri}`);
  await mongoose.connect(uri);
  console.log('Connected to MongoDB successfully.');

  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('Database connection failed');
  }

  const products = await db.collection('products').find({}).toArray();
  console.log(`Found ${products.length} products in the database. Updating variants and options...`);

  let updatedCount = 0;

  for (const product of products) {
    let changed = false;
    const variants = product.variants || [];
    const options = product.options || [];

    // 1. Generate persistent IDs for variants
    for (const variant of variants) {
      if (!variant._id) {
        const newId = new mongoose.Types.ObjectId();
        variant._id = newId;
        variant.id = newId.toString();
        changed = true;
      } else if (!variant.id) {
        variant.id = variant._id.toString();
        changed = true;
      }
    }

    // 2. Generate persistent IDs for options
    for (const option of options) {
      if (!option._id) {
        const newId = new mongoose.Types.ObjectId();
        option._id = newId;
        option.id = newId.toString();
        changed = true;
      } else if (!option.id) {
        option.id = option._id.toString();
        changed = true;
      }
    }

    if (changed) {
      await db.collection('products').updateOne(
        { _id: product._id },
        { $set: { variants, options } }
      );
      updatedCount++;
      console.log(`Updated product: "${product.title}" (ID: ${product._id})`);
    }
  }

  console.log(`\nSuccessfully updated ${updatedCount} products with persistent variant and option IDs!`);
  await mongoose.disconnect();
}

run().catch(err => {
  console.error('Migration failed with error:', err);
  process.exit(1);
});
