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

const unsplashImages = [
  {
    title: 'Samsung Galaxy S24 Ultra',
    url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'samsung_galaxy_s24_ultra.jpg'
  },
  {
    title: 'Redmi Note 13 Pro',
    url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'redmi_note_13_pro.jpg'
  },
  {
    title: 'Honor X9b',
    url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'honor_x9b.jpg'
  },
  {
    title: 'MacBook Air M2',
    url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'macbook_air_m2.jpg'
  },
  {
    title: 'HP Victus 15',
    url: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'hp_victus_15.jpg'
  },
  {
    title: 'Lenovo IdeaPad 3',
    url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'lenovo_ideapad_3.jpg'
  },
  {
    title: 'ASUS TUF Gaming A15',
    url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'asus_tuf_gaming_a15.jpg'
  },
  {
    title: 'Apple AirPods 3',
    url: 'https://images.unsplash.com/photo-1588449668338-d151688c3a7e?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'apple_airpods_3.jpg'
  },
  {
    title: 'JBL Charge 5',
    url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'jbl_charge_5.jpg'
  },
  {
    title: 'Xiaomi Mi 20W Powerbank',
    url: 'https://images.unsplash.com/photo-1609592424109-dd9892f1b17c?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'xiaomi_mi_20w_powerbank.jpg'
  },
  {
    title: 'Artel Konditsioner 12',
    url: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'artel_konditsioner_12.jpg'
  },
  {
    title: 'Samsung Kir yuvish mashinasi',
    url: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'samsung_washing_machine.jpg'
  },
  {
    title: 'Apple Watch Series 9',
    url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'apple_watch_series_9.jpg'
  },
  {
    title: 'Samsung Galaxy Watch 6',
    url: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'samsung_galaxy_watch_6.jpg'
  },
  {
    title: 'Redmi Watch 4',
    url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&h=600&q=80',
    fileName: 'redmi_watch_4.jpg'
  }
];

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';
  console.log(`Connecting to MongoDB at: ${uri}`);
  await mongoose.connect(uri);

  const FileModel = mongoose.model('File', fileSchema, 'files');
  const ProductModel = mongoose.model('Product', productSchema, 'products');

  const appRoot = path.resolve(__dirname, '..');
  const mediasDir = path.join(appRoot, 'medias');
  await fs.ensureDir(mediasDir);

  for (const imgInfo of unsplashImages) {
    console.log(`\nProcessing "${imgInfo.title}"...`);

    const product = await ProductModel.findOne({ title: imgInfo.title });
    if (!product) {
      console.warn(`Product not found: "${imgInfo.title}". Skipping.`);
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
          console.log(`Deleted old File document: ${product.imageId}`);
        }
      } catch (err: any) {
        console.warn(`Failed to clean up old image for "${imgInfo.title}": ${err.message}`);
      }
    }

    // Download the new image
    try {
      console.log(`Downloading image from Unsplash: ${imgInfo.url}`);
      const response = await fetch(imgInfo.url);
      if (!response.ok) {
        throw new Error(`Failed to download: ${response.statusText}`);
      }
      
      const buffer = Buffer.from(await response.arrayBuffer());
      const storedName = `${randomUUID()}.jpg`;
      const targetPath = path.join(mediasDir, storedName);

      await fs.writeFile(targetPath, buffer);
      console.log(`Saved image to: ${targetPath}`);

      // Create new File doc
      const newFile = await FileModel.create({
        url: `/medias/${storedName}`,
        name: imgInfo.fileName,
        storedName: storedName
      });
      console.log(`Created new File document in DB with ID: ${newFile._id}`);

      // Link to product
      product.imageId = newFile._id;
      await product.save();
      console.log(`Linked product "${imgInfo.title}" to image ID: ${newFile._id}`);
    } catch (err: any) {
      console.error(`Failed to process "${imgInfo.title}":`, err.message);
    }
  }

  console.log('\nAll products processed successfully!');
  await mongoose.disconnect();
}

run().catch(console.error);
