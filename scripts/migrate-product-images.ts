import mongoose from 'mongoose';
import * as dotenv from 'dotenv';

dotenv.config();

const productSchema = new mongoose.Schema({
  title: String,
  imageId: mongoose.Schema.Types.ObjectId,
  imageIds: [mongoose.Schema.Types.ObjectId]
}, { strict: false, timestamps: true });

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';
  console.log(`Connecting to MongoDB at: ${uri}`);
  await mongoose.connect(uri);

  const ProductModel = mongoose.model('Product', productSchema, 'products');

  // Find all products that have the old single imageId field
  const products = await ProductModel.find({ imageId: { $exists: true, $ne: null } });
  console.log(`Found ${products.length} products to migrate.`);

  for (const product of products) {
    const oldImageId = (product as any).imageId;
    console.log(`Migrating product "${product.title}"... old imageId: ${oldImageId}`);

    await ProductModel.updateOne(
      { _id: product._id },
      {
        $set: { imageIds: [oldImageId] },
        $unset: { imageId: "" }
      }
    );
  }

  console.log('Migration completed successfully!');
  await mongoose.disconnect();
}

run().catch(console.error);
