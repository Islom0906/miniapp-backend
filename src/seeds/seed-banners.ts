import mongoose from 'mongoose';
import * as dotenv from 'dotenv';

dotenv.config();

const TENANT_ID = '6a7057832464e01161dbee96';

// Category Schema
const CategorySchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  name: { type: String, required: true },
}, { timestamps: true });

// Product Schema
const ProductSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  title: { type: String, required: true },
  price: { type: Number, required: true },
}, { timestamps: true });

// File Schema
const FileSchema = new mongoose.Schema({
  url: { type: String, required: true },
  name: { type: String, required: true },
  storedName: { type: String, required: true },
}, { timestamps: true });

// Banner Schema
const BannerSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  imageId: { type: mongoose.Schema.Types.ObjectId, ref: 'File', required: true },
  linkType: { type: String, enum: ['product', 'category'], required: true },
  linkId: { type: mongoose.Schema.Types.ObjectId, required: true },
  title: { type: String },
  description: { type: String },
  isActive: { type: Boolean, default: true },
  displayOrder: { type: Number, default: 0 }
}, { timestamps: true });

async function seedBanners() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';
  console.log(`Connecting to MongoDB at: ${uri}`);
  await mongoose.connect(uri);
  console.log('MongoDB connected.');

  const Category = mongoose.model('Category', CategorySchema, 'categories');
  const Product = mongoose.model('Product', ProductSchema, 'products');
  const FileModel = mongoose.model('File', FileSchema, 'files');
  const Banner = mongoose.model('Banner', BannerSchema, 'banners');

  // 1. Clean existing banners for this tenant
  console.log(`Clearing existing banners for tenant: ${TENANT_ID}`);
  const deletedBanners = await Banner.deleteMany({ tenantId: TENANT_ID });
  console.log(`Deleted ${deletedBanners.deletedCount} banners.`);

  // 2. Fetch some products and categories to link the banners to
  const iphone = await Product.findOne({ tenantId: TENANT_ID, title: /iPhone 15 Pro Max/i });
  const macbook = await Product.findOne({ tenantId: TENANT_ID, title: /MacBook Pro M3/i });
  const accessoriesCat = await Category.findOne({ tenantId: TENANT_ID, name: /Aksessuarlar/i });
  const appliancesCat = await Category.findOne({ tenantId: TENANT_ID, name: /Maishiy Texnika/i });

  if (!iphone || !macbook || !accessoriesCat || !appliancesCat) {
    console.log('Could not find all required products or categories. Please make sure to run "npm run seed:data" first!');
    await mongoose.disconnect();
    return;
  }

  console.log(`Found iPhone ID: ${iphone._id}`);
  console.log(`Found MacBook ID: ${macbook._id}`);
  console.log(`Found Accessories Category ID: ${accessoriesCat._id}`);
  console.log(`Found Appliances Category ID: ${appliancesCat._id}`);

  // 3. Create mock image files in the database
  const images = [
    { url: '/medias/iphone_sale_banner.jpg', name: 'iphone_sale_banner.jpg', storedName: 'mock-iphone-banner.jpg' },
    { url: '/medias/macbook_banner.jpg', name: 'macbook_banner.jpg', storedName: 'mock-macbook-banner.jpg' },
    { url: '/medias/accessories_banner.jpg', name: 'accessories_banner.jpg', storedName: 'mock-accessories-banner.jpg' },
    { url: '/medias/appliances_banner.jpg', name: 'appliances_banner.jpg', storedName: 'mock-appliances-banner.jpg' }
  ];

  console.log('Seeding mock files...');
  const createdFiles = [];
  for (const img of images) {
    let fileDoc = await FileModel.findOne({ url: img.url });
    if (!fileDoc) {
      fileDoc = await FileModel.create(img);
      console.log(`Created mock file: ${img.url}`);
    } else {
      console.log(`Mock file already exists: ${img.url}`);
    }
    createdFiles.push(fileDoc);
  }

  // 4. Create Banners
  const bannerData: Array<{
    tenantId: mongoose.Types.ObjectId;
    imageId: any;
    linkType: 'product' | 'category';
    linkId: mongoose.Types.ObjectId;
    title: string;
    description: string;
    isActive: boolean;
    displayOrder: number;
  }> = [
    {
      tenantId: new mongoose.Types.ObjectId(TENANT_ID),
      imageId: createdFiles[0]._id,
      linkType: 'product',
      linkId: iphone._id,
      title: 'Yozgi Katta Chegirma! iPhone 15 Pro Max',
      description: 'Eng soʻnggi rusumdagi Apple smartfonini qulay narxda xarid qiling!',
      isActive: true,
      displayOrder: 1
    },
    {
      tenantId: new mongoose.Types.ObjectId(TENANT_ID),
      imageId: createdFiles[1]._id,
      linkType: 'product',
      linkId: macbook._id,
      title: 'Kreativlikni yangi darajaga olib chiqing',
      description: 'MacBook Pro M3 bilan ishlash tezligini his eting.',
      isActive: true,
      displayOrder: 2
    },
    {
      tenantId: new mongoose.Types.ObjectId(TENANT_ID),
      imageId: createdFiles[2]._id,
      linkType: 'category',
      linkId: accessoriesCat._id,
      title: 'Premium Aksessuarlar',
      description: 'Apple AirPods, Sony quloqchinlari va boshqa aksessuarlarga 15% gacha chegirmalar.',
      isActive: true,
      displayOrder: 3
    },
    {
      tenantId: new mongoose.Types.ObjectId(TENANT_ID),
      imageId: createdFiles[3]._id,
      linkType: 'category',
      linkId: appliancesCat._id,
      title: 'Uyingiz uchun Maishiy Texnika',
      description: 'Artel, Samsung va LG kompaniyalarining eng sifatli maishiy texnikalari jamlanmasi.',
      isActive: false,
      displayOrder: 4
    }
  ];

  console.log('Seeding banners...');
  for (const b of bannerData) {
    const createdBanner = await Banner.create(b);
    if (createdBanner) {
      console.log(`Banner created: "${createdBanner.title}" (Link: ${createdBanner.linkType} -> ${createdBanner.linkId})`);
    }
  }

  console.log('Banner seeding completed successfully!');
  await mongoose.disconnect();
}

seedBanners().catch(err => {
  console.error('Failed to seed banners:', err);
  process.exit(1);
});
