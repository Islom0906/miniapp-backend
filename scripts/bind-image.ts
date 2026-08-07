import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs-extra';
import { randomUUID } from 'crypto';

dotenv.config();

const fileSchema = new mongoose.Schema({
  url: { type: String, required: true },
  name: { type: String, required: true },
  storedName: { type: String, required: true }
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  imageId: { type: mongoose.Schema.Types.ObjectId, ref: 'File' }
}, { timestamps: true });

async function run() {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error('Usage: npx ts-node scripts/bind-image.ts "<productTitle>" "<absoluteImagePath>"');
    process.exit(1);
  }

  const [productTitle, imagePath] = args;
  console.log(`Binding image for product "${productTitle}" from path: ${imagePath}`);

  if (!fs.existsSync(imagePath)) {
    console.error(`Image path does not exist: ${imagePath}`);
    process.exit(1);
  }

  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';
  await mongoose.connect(uri);

  const FileModel = mongoose.model('File', fileSchema, 'files');
  const ProductModel = mongoose.model('Product', productSchema, 'products');

  // Find the product
  const product = await ProductModel.findOne({ title: productTitle });
  if (!product) {
    console.error(`Product not found with title: "${productTitle}"`);
    await mongoose.disconnect();
    process.exit(1);
  }

  // Ensure medias directory exists
  const appRoot = path.resolve(__dirname, '..');
  const mediasDir = path.join(appRoot, 'medias');
  await fs.ensureDir(mediasDir);

  // Generate unique file name
  const originalName = path.basename(imagePath);
  const ext = path.extname(originalName);
  const storedName = `${randomUUID()}${ext}`;
  const targetPath = path.join(mediasDir, storedName);

  // Copy file
  await fs.copy(imagePath, targetPath);
  console.log(`Copied image to: ${targetPath}`);

  // Create File in DB
  const fileDoc = await FileModel.create({
    url: `/medias/${storedName}`,
    name: originalName,
    storedName: storedName
  });
  console.log(`Created File document in DB with ID: ${fileDoc._id}`);

  // Update Product imageId
  product.imageId = fileDoc._id;
  await product.save();
  console.log(`Successfully updated product "${productTitle}" with imageId: ${fileDoc._id}`);

  await mongoose.disconnect();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
