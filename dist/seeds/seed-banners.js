"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();
const TENANT_ID = '6a7057832464e01161dbee96';
const CategorySchema = new mongoose_1.default.Schema({
    tenantId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    name: { type: String, required: true },
}, { timestamps: true });
const ProductSchema = new mongoose_1.default.Schema({
    tenantId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    categoryId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Category', required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
}, { timestamps: true });
const FileSchema = new mongoose_1.default.Schema({
    url: { type: String, required: true },
    name: { type: String, required: true },
    storedName: { type: String, required: true },
}, { timestamps: true });
const BannerSchema = new mongoose_1.default.Schema({
    tenantId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    imageId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'File', required: true },
    linkType: { type: String, enum: ['product', 'category'], required: true },
    linkId: { type: mongoose_1.default.Schema.Types.ObjectId, required: true },
    title: { type: String },
    description: { type: String },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 }
}, { timestamps: true });
async function seedBanners() {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';
    console.log(`Connecting to MongoDB at: ${uri}`);
    await mongoose_1.default.connect(uri);
    console.log('MongoDB connected.');
    const Category = mongoose_1.default.model('Category', CategorySchema, 'categories');
    const Product = mongoose_1.default.model('Product', ProductSchema, 'products');
    const FileModel = mongoose_1.default.model('File', FileSchema, 'files');
    const Banner = mongoose_1.default.model('Banner', BannerSchema, 'banners');
    console.log(`Clearing existing banners for tenant: ${TENANT_ID}`);
    const deletedBanners = await Banner.deleteMany({ tenantId: TENANT_ID });
    console.log(`Deleted ${deletedBanners.deletedCount} banners.`);
    const iphone = await Product.findOne({ tenantId: TENANT_ID, title: /iPhone 15 Pro Max/i });
    const macbook = await Product.findOne({ tenantId: TENANT_ID, title: /MacBook Pro M3/i });
    const accessoriesCat = await Category.findOne({ tenantId: TENANT_ID, name: /Aksessuarlar/i });
    const appliancesCat = await Category.findOne({ tenantId: TENANT_ID, name: /Maishiy Texnika/i });
    if (!iphone || !macbook || !accessoriesCat || !appliancesCat) {
        console.log('Could not find all required products or categories. Please make sure to run "npm run seed:data" first!');
        await mongoose_1.default.disconnect();
        return;
    }
    console.log(`Found iPhone ID: ${iphone._id}`);
    console.log(`Found MacBook ID: ${macbook._id}`);
    console.log(`Found Accessories Category ID: ${accessoriesCat._id}`);
    console.log(`Found Appliances Category ID: ${appliancesCat._id}`);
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
        }
        else {
            console.log(`Mock file already exists: ${img.url}`);
        }
        createdFiles.push(fileDoc);
    }
    const bannerData = [
        {
            tenantId: new mongoose_1.default.Types.ObjectId(TENANT_ID),
            imageId: createdFiles[0]._id,
            linkType: 'product',
            linkId: iphone._id,
            title: 'Yozgi Katta Chegirma! iPhone 15 Pro Max',
            description: 'Eng soʻnggi rusumdagi Apple smartfonini qulay narxda xarid qiling!',
            isActive: true,
            displayOrder: 1
        },
        {
            tenantId: new mongoose_1.default.Types.ObjectId(TENANT_ID),
            imageId: createdFiles[1]._id,
            linkType: 'product',
            linkId: macbook._id,
            title: 'Kreativlikni yangi darajaga olib chiqing',
            description: 'MacBook Pro M3 bilan ishlash tezligini his eting.',
            isActive: true,
            displayOrder: 2
        },
        {
            tenantId: new mongoose_1.default.Types.ObjectId(TENANT_ID),
            imageId: createdFiles[2]._id,
            linkType: 'category',
            linkId: accessoriesCat._id,
            title: 'Premium Aksessuarlar',
            description: 'Apple AirPods, Sony quloqchinlari va boshqa aksessuarlarga 15% gacha chegirmalar.',
            isActive: true,
            displayOrder: 3
        },
        {
            tenantId: new mongoose_1.default.Types.ObjectId(TENANT_ID),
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
    await mongoose_1.default.disconnect();
}
seedBanners().catch(err => {
    console.error('Failed to seed banners:', err);
    process.exit(1);
});
//# sourceMappingURL=seed-banners.js.map