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

const retryImages = [
  {
    title: 'Apple AirPods 3',
    url: 'https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'apple_airpods_3.jpg'
  },
  {
    title: 'Xiaomi Mi 20W Powerbank',
    url: 'https://images.unsplash.com/photo-1624996379697-f01d168b1a52?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'xiaomi_mi_20w_powerbank.jpg'
  }
];

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';
  console.log(`Connecting to MongoDB...`);
  await mongoose.connect(uri);

  const FileModel = mongoose.model('File', fileSchema, 'files');
  const ProductModel = mongoose.model('Product', productSchema, 'products');

  const appRoot = path.resolve(__dirname, '..');
  const mediasDir = path.join(appRoot, 'medias');

  for (const imgInfo of retryImages) {
    console.log(`Processing "${imgInfo.title}"...`);

    const product = await ProductModel.findOne({ title: imgInfo.title });
    if (!product) {
      console.warn(`Product not found: "${imgInfo.title}"`);
      continue;
    }

    // Clean up old image if it exists
    if (product.imageId) {
      try {
        const oldFile = await FileModel.findById(product.imageId);
        if (oldFile) {
          const oldFilePath = path.join(mediasDir, oldFile.storedName);
          if (await fs.pathExists(oldFilePath)) {
            await fs.remove(oldFilePath);
            console.log(`Deleted old physical file: ${oldFilePath}`);
          }
          await FileModel.deleteOne({ _id: product.imageId });
        }
      } catch (err: any) {
        console.warn(`Error cleaning up old image for "${imgInfo.title}": ${err.message}`);
      }
    }

    try {
      console.log(`Downloading: ${imgInfo.url}`);
      const response = await fetch(imgInfo.url);
      if (!response.ok) {
        throw new Error(`Failed to download: ${response.statusText}`);
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      const storedName = `${randomUUID()}.jpg`;
      const targetPath = path.join(mediasDir, storedName);

      await fs.writeFile(targetPath, buffer);
      console.log(`Saved image to: ${targetPath}`);

      const newFile = await FileModel.create({
        url: `/medias/${storedName}`,
        name: imgInfo.fileName,
        storedName: storedName
      });

      product.imageId = newFile._id;
      await product.save();
      console.log(`Linked product "${imgInfo.title}" to image ID: ${newFile._id}`);
    } catch (err: any) {
      console.error(`Failed to process "${imgInfo.title}":`, err.message);
    }
  }

  await mongoose.disconnect();
  console.log('Done!');
}

run().catch(console.error);
