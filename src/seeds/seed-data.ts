import mongoose from 'mongoose';
import * as dotenv from 'dotenv';

dotenv.config();

const TENANT_ID = '6a7057832464e01161dbee96';

// Category Schema
const CategorySchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  name: { type: String, required: true },
  filters: [{
    _id: false,
    key: { type: String, required: true },
    values: { type: [String], default: [] }
  }]
}, { timestamps: true });

// File Schema
const FileSchema = new mongoose.Schema({
  url: { type: String, required: true },
  name: { type: String, required: true },
  storedName: { type: String, required: true },
}, { timestamps: true });

// Product Schema
const ProductSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  title: { type: String, required: true },
  price: { type: Number, required: true },
  discount_price: { type: Number, default: 0 },
  cost_price: { type: Number, default: 0 },
  hasVariantPricing: { type: Boolean, default: false },
  inStock: { type: Boolean, default: true },
  viewsCount: { type: Number, default: 0 },
  attributes: { type: Map, of: String, default: {} },
  text: { type: String, required: false },
  characteristics: [{
    _id: false,
    key: { type: String, required: true },
    value: { type: String, required: true }
  }],
  options: [{
    _id: false,
    name: { type: String, required: true },
    values: { type: [String], default: [] }
  }],
  variants: [{
    _id: false,
    price: { type: Number, required: false },
    discount_price: { type: Number, required: false },
    cost_price: { type: Number, required: false },
    inStock: { type: Boolean, default: true },
    attributes: { type: Map, of: String, default: {} }
  }],
  imageIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'File', default: [] }]
}, { timestamps: true });

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';
  console.log(`Connecting to MongoDB at: ${uri}`);
  await mongoose.connect(uri);
  console.log('MongoDB connected successfully.');

  const Category = mongoose.model('Category', CategorySchema, 'categories');
  const Product = mongoose.model('Product', ProductSchema, 'products');
  const FileModel = mongoose.model('File', FileSchema, 'files');

  // Ensure we have some default files or get their references
  let iphoneImg = await FileModel.findOne({ url: '/medias/iphone_sale_banner.jpg' });
  let macbookImg = await FileModel.findOne({ url: '/medias/macbook_banner.jpg' });
  let accessoriesImg = await FileModel.findOne({ url: '/medias/accessories_banner.jpg' });
  let appliancesImg = await FileModel.findOne({ url: '/medias/appliances_banner.jpg' });

  // If they don't exist, create them
  if (!iphoneImg) iphoneImg = await FileModel.create({ url: '/medias/iphone_sale_banner.jpg', name: 'iphone_sale_banner.jpg', storedName: 'mock-iphone-banner.jpg' });
  if (!macbookImg) macbookImg = await FileModel.create({ url: '/medias/macbook_banner.jpg', name: 'macbook_banner.jpg', storedName: 'mock-macbook-banner.jpg' });
  if (!accessoriesImg) accessoriesImg = await FileModel.create({ url: '/medias/accessories_banner.jpg', name: 'accessories_banner.jpg', storedName: 'mock-accessories-banner.jpg' });
  if (!appliancesImg) appliancesImg = await FileModel.create({ url: '/medias/appliances_banner.jpg', name: 'appliances_banner.jpg', storedName: 'mock-appliances-banner.jpg' });

  // 1. Clear existing categories and products for this specific tenant to avoid duplicates
  console.log(`Clearing existing categories and products for tenant: ${TENANT_ID}`);
  const deletedProducts = await Product.deleteMany({ tenantId: TENANT_ID });
  const deletedCategories = await Category.deleteMany({ tenantId: TENANT_ID });
  console.log(`Deleted ${deletedProducts.deletedCount} products and ${deletedCategories.deletedCount} categories.`);

  // 2. Define Category Data
  const categoriesData = [
    {
      name: 'Smartfonlar va Telefonlar',
      filters: [
        { key: 'Brand', values: ['Apple', 'Samsung', 'Xiaomi', 'Honor'] },
        { key: 'Memory', values: ['128GB', '256GB', '512GB'] },
        { key: 'Color', values: ['Black', 'Blue', 'Gold', 'Silver'] }
      ]
    },
    {
      name: 'Noutbuklar va Kompyuterlar',
      filters: [
        { key: 'Brand', values: ['Apple', 'HP', 'Lenovo', 'ASUS'] },
        { key: 'RAM', values: ['8GB', '16GB', '32GB'] },
        { key: 'CPU', values: ['Intel i5', 'Intel i7', 'Apple M2', 'Apple M3'] }
      ]
    },
    {
      name: 'Aksessuarlar va Quloqchinlar',
      filters: [
        { key: 'Brand', values: ['Apple', 'Sony', 'JBL', 'Xiaomi'] },
        { key: 'Type', values: ['Quloqchinlar', 'Zaryadlovchi', 'Powerbank'] }
      ]
    },
    {
      name: 'Maishiy Texnika',
      filters: [
        { key: 'Brand', values: ['Artel', 'Samsung', 'LG', 'Bosch'] },
        { key: 'Color', values: ['White', 'Silver', 'Black'] }
      ]
    },
    {
      name: 'Smart Soatlar',
      filters: [
        { key: 'Brand', values: ['Apple', 'Samsung', 'Xiaomi'] },
        { key: 'Gender', values: ['Erkaklar uchun', 'Ayollar uchun', 'Uniseks'] }
      ]
    }
  ];

  console.log('Seeding categories...');
  const createdCategories = [];
  for (const cat of categoriesData) {
    const newCat = await Category.create({
      tenantId: new mongoose.Types.ObjectId(TENANT_ID),
      name: cat.name,
      filters: cat.filters
    });
    createdCategories.push(newCat);
    console.log(`Category created: "${newCat.name}" (ID: ${newCat._id})`);
  }

  // 3. Define Product Data linked to created categories
  const productsData = [
    // ==========================================
    // CASE 1: Different Variant Pricing (8 products)
    // ==========================================
    // 1. iPhone 15 Pro Max
    {
      categoryName: 'Smartfonlar va Telefonlar',
      title: 'iPhone 15 Pro Max',
      price: 14000000,
      discount_price: 13000000,
      cost_price: 11500000,
      hasVariantPricing: true,
      inStock: true,
      viewsCount: 245,
      attributes: { Brand: 'Apple', Memory: '128GB', Color: 'Silver' },
      text: 'Titan korpusli va A17 Pro chipli flagman smartfon.',
      characteristics: [
        { key: 'Ekran o\'lchami', value: '6.7 dyum' },
        { key: 'Og\'irligi', value: '221g' }
      ],
      options: [
        { name: 'Color', values: ['Silver', 'Black'] },
        { name: 'Memory', values: ['128GB', '256GB'] },
        { name: 'Material', values: ['Titanium', 'Aluminum'] }
      ],
      variants: [
        { price: 14000000, discount_price: 13000000, cost_price: 11500000, inStock: true, attributes: { Color: 'Silver', Memory: '128GB', Material: 'Titanium' } },
        { price: 14500000, discount_price: 13500000, cost_price: 12000000, inStock: true, attributes: { Color: 'Black', Memory: '128GB', Material: 'Titanium' } },
        { price: 15400000, discount_price: 14500000, cost_price: 13000000, inStock: true, attributes: { Color: 'Silver', Memory: '256GB', Material: 'Titanium' } },
        { price: 16000000, discount_price: 15000000, cost_price: 13500000, inStock: true, attributes: { Color: 'Black', Memory: '256GB', Material: 'Titanium' } },
        { price: 16500000, discount_price: 15500000, cost_price: 14000000, inStock: true, attributes: { Color: 'Silver', Memory: '128GB', Material: 'Aluminum' } },
        { price: 17000000, discount_price: 16000000, cost_price: 14500000, inStock: true, attributes: { Color: 'Black', Memory: '128GB', Material: 'Aluminum' } },
        { price: 18200000, discount_price: 17200000, cost_price: 15500000, inStock: true, attributes: { Color: 'Silver', Memory: '256GB', Material: 'Aluminum' } },
        { price: 19000000, discount_price: 18000000, cost_price: 16000000, inStock: true, attributes: { Color: 'Black', Memory: '256GB', Material: 'Aluminum' } }
      ]
    },
    // 2. Samsung Galaxy S24 Ultra
    {
      categoryName: 'Smartfonlar va Telefonlar',
      title: 'Samsung Galaxy S24 Ultra',
      price: 14800000,
      discount_price: 13900000,
      cost_price: 12000000,
      hasVariantPricing: true,
      inStock: true,
      viewsCount: 189,
      attributes: { Brand: 'Samsung', Memory: '256GB', Color: 'Black' },
      text: 'AI imkoniyatlari va 200MP kameraga ega bo\'lgan Samsung flagmani.',
      characteristics: [
        { key: 'Ekran', value: '6.8 dyum Dynamic AMOLED' }
      ],
      options: [
        { name: 'Color', values: ['Black', 'Gray'] },
        { name: 'Memory', values: ['256GB', '512GB'] }
      ],
      variants: [
        { price: 14800000, discount_price: 13900000, cost_price: 12000000, inStock: true, attributes: { Color: 'Black', Memory: '256GB' } },
        { price: 15000000, discount_price: 14100000, cost_price: 12200000, inStock: true, attributes: { Color: 'Gray', Memory: '256GB' } },
        { price: 16800000, discount_price: 15900000, cost_price: 14000000, inStock: true, attributes: { Color: 'Black', Memory: '512GB' } },
        { price: 17000000, discount_price: 16100000, cost_price: 14200000, inStock: true, attributes: { Color: 'Gray', Memory: '512GB' } }
      ]
    },
    // 3. MacBook Pro M3
    {
      categoryName: 'Noutbuklar va Kompyuterlar',
      title: 'MacBook Pro M3',
      price: 24000000,
      discount_price: 23000000,
      cost_price: 20000000,
      hasVariantPricing: true,
      inStock: true,
      viewsCount: 310,
      attributes: { Brand: 'Apple' },
      text: 'Professional vazifalar uchun mo\'ljallangan yuqori unumdorlikdagi noutbuk.',
      characteristics: [
        { key: 'Ekran', value: '14.2 dyum Liquid Retina XDR' }
      ],
      options: [
        { name: 'RAM', values: ['8GB', '16GB'] },
        { name: 'SSD', values: ['512GB', '1TB'] }
      ],
      variants: [
        { price: 24000000, discount_price: 23000000, cost_price: 20000000, inStock: true, attributes: { RAM: '8GB', SSD: '512GB' } },
        { price: 26500000, discount_price: 25500000, cost_price: 22000000, inStock: true, attributes: { RAM: '16GB', SSD: '512GB' } },
        { price: 28000000, discount_price: 27000000, cost_price: 23500000, inStock: true, attributes: { RAM: '8GB', SSD: '1TB' } },
        { price: 30500000, discount_price: 29500000, cost_price: 25500000, inStock: true, attributes: { RAM: '16GB', SSD: '1TB' } }
      ]
    },
    // 4. ASUS TUF Gaming A15
    {
      categoryName: 'Noutbuklar va Kompyuterlar',
      title: 'ASUS TUF Gaming A15',
      price: 11500000,
      discount_price: 11000000,
      cost_price: 9500000,
      hasVariantPricing: true,
      inStock: true,
      viewsCount: 154,
      attributes: { Brand: 'ASUS' },
      text: 'Harbiy standart darajasidagi mustahkamlik va yuqori gaming unumdorligi.',
      characteristics: [
        { key: 'Ekran', value: '15.6 dyum 144Hz' }
      ],
      options: [
        { name: 'RAM', values: ['16GB', '32GB'] },
        { name: 'GPU', values: ['RTX 4050', 'RTX 4060'] }
      ],
      variants: [
        { price: 11500000, discount_price: 11000000, cost_price: 9500000, inStock: true, attributes: { RAM: '16GB', GPU: 'RTX 4050' } },
        { price: 12800000, discount_price: 12200000, cost_price: 10500000, inStock: true, attributes: { RAM: '32GB', GPU: 'RTX 4050' } },
        { price: 13500000, discount_price: 12900000, cost_price: 11200000, inStock: true, attributes: { RAM: '16GB', GPU: 'RTX 4060' } },
        { price: 14800000, discount_price: 14100000, cost_price: 12200000, inStock: true, attributes: { RAM: '32GB', GPU: 'RTX 4060' } }
      ]
    },
    // 5. Apple Watch Series 9
    {
      categoryName: 'Smart Soatlar',
      title: 'Apple Watch Series 9',
      price: 5200000,
      discount_price: 4900000,
      cost_price: 4200000,
      hasVariantPricing: true,
      inStock: true,
      viewsCount: 220,
      attributes: { Brand: 'Apple' },
      text: 'Yangi S9 chipi va Double Tap imo-ishorasi bilan ishlaydigan original aqlli soat.',
      characteristics: [
        { key: 'Ekran', value: 'OLED Retina Always-On' }
      ],
      options: [
        { name: 'Size', values: ['41mm', '45mm'] },
        { name: 'Connectivity', values: ['GPS', 'Cellular'] }
      ],
      variants: [
        { price: 5200000, discount_price: 4900000, cost_price: 4200000, inStock: true, attributes: { Size: '41mm', Connectivity: 'GPS' } },
        { price: 5800000, discount_price: 5500000, cost_price: 4800000, inStock: true, attributes: { Size: '45mm', Connectivity: 'GPS' } },
        { price: 6500000, discount_price: 6100000, cost_price: 5400000, inStock: true, attributes: { Size: '41mm', Connectivity: 'Cellular' } },
        { price: 7100000, discount_price: 6700000, cost_price: 5900000, inStock: true, attributes: { Size: '45mm', Connectivity: 'Cellular' } }
      ]
    },
    // 6. LG Muzlatgich Smart
    {
      categoryName: 'Maishiy Texnika',
      title: 'LG Muzlatgich Smart',
      price: 12000000,
      discount_price: 11500000,
      cost_price: 9600000,
      hasVariantPricing: true,
      inStock: true,
      viewsCount: 165,
      attributes: { Brand: 'LG' },
      text: 'No Frost tizimi va Smart Inverter kompressorga ega zamonaviy muzlatgich.',
      characteristics: [
        { key: 'Eritish tizimi', value: 'No Frost' }
      ],
      options: [
        { name: 'Color', values: ['Black', 'Silver'] },
        { name: 'Capacity', values: ['340L', '400L'] }
      ],
      variants: [
        { price: 12500000, discount_price: 11900000, cost_price: 10000000, inStock: true, attributes: { Color: 'Black', Capacity: '340L' } },
        { price: 12000000, discount_price: 11500000, cost_price: 9600000, inStock: true, attributes: { Color: 'Silver', Capacity: '340L' } },
        { price: 14500000, discount_price: 13900000, cost_price: 11800000, inStock: true, attributes: { Color: 'Black', Capacity: '400L' } },
        { price: 14000000, discount_price: 13400000, cost_price: 11400000, inStock: true, attributes: { Color: 'Silver', Capacity: '400L' } }
      ]
    },
    // 7. Sony WH-1000XM5
    {
      categoryName: 'Aksessuarlar va Quloqchinlar',
      title: 'Sony WH-1000XM5',
      price: 4900000,
      discount_price: 4500000,
      cost_price: 3800000,
      hasVariantPricing: true,
      inStock: true,
      viewsCount: 320,
      attributes: { Brand: 'Sony' },
      text: 'Bozordagi eng yaxshi shovqinni to\'suvchi (ANC) premium quloqchin.',
      characteristics: [
        { key: 'Shovqinni to\'sish', value: 'Faol (ANC)' }
      ],
      options: [
        { name: 'Color', values: ['Black', 'Silver'] }
      ],
      variants: [
        { price: 4900000, discount_price: 4500000, cost_price: 3800000, inStock: true, attributes: { Color: 'Black' } },
        { price: 5100000, discount_price: 4700000, cost_price: 4000000, inStock: true, attributes: { Color: 'Silver' } }
      ]
    },
    // 8. HP Victus 15
    {
      categoryName: 'Noutbuklar va Kompyuterlar',
      title: 'HP Victus 15',
      price: 9800000,
      discount_price: 9300000,
      cost_price: 8000000,
      hasVariantPricing: true,
      inStock: true,
      viewsCount: 145,
      attributes: { Brand: 'HP' },
      text: 'Hamyonbop va kuchli o\'yinbop (gaming) noutbuki.',
      characteristics: [
        { key: 'Video karta', value: 'NVIDIA RTX 3050' }
      ],
      options: [
        { name: 'Storage', values: ['512GB', '1TB'] }
      ],
      variants: [
        { price: 9800000, discount_price: 9300000, cost_price: 8000000, inStock: true, attributes: { Storage: '512GB' } },
        { price: 10800000, discount_price: 10200000, cost_price: 8800000, inStock: true, attributes: { Storage: '1TB' } }
      ]
    },

    // ==========================================
    // CASE 2: Same Pricing for All Variants (8 products)
    // ==========================================
    // 9. iPhone 15
    {
      categoryName: 'Smartfonlar va Telefonlar',
      title: 'iPhone 15',
      price: 11200000,
      discount_price: 10500000,
      cost_price: 9000000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 120,
      attributes: { Brand: 'Apple' },
      text: 'Zamonaviy dizayn va dinamik orolchali (Dynamic Island) smartfon.',
      characteristics: [
        { key: 'Ekran', value: '6.1 dyum OLED' }
      ],
      options: [
        { name: 'Color', values: ['Blue', 'Black'] }
      ],
      variants: [
        { inStock: true, attributes: { Color: 'Blue' } },
        { inStock: true, attributes: { Color: 'Black' } }
      ]
    },
    // 10. Redmi Note 13 Pro
    {
      categoryName: 'Smartfonlar va Telefonlar',
      title: 'Redmi Note 13 Pro',
      price: 3600000,
      discount_price: 0,
      cost_price: 3000000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 88,
      attributes: { Brand: 'Xiaomi' },
      text: 'Hamyonbop narxda yuqori sifatli kamera va tezkor quvvatlash.',
      characteristics: [
        { key: 'Ekran', value: '6.67 dyum AMOLED' }
      ],
      options: [
        { name: 'Color', values: ['Black', 'Blue'] }
      ],
      variants: [
        { inStock: true, attributes: { Color: 'Black' } },
        { inStock: true, attributes: { Color: 'Blue' } }
      ]
    },
    // 11. MacBook Air M2
    {
      categoryName: 'Noutbuklar va Kompyuterlar',
      title: 'MacBook Air M2',
      price: 13500000,
      discount_price: 12900000,
      cost_price: 11000000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 195,
      attributes: { Brand: 'Apple' },
      text: 'Yupqa, yengil va o\'ta samarador Apple noutbuki.',
      characteristics: [
        { key: 'Ekran', value: '13.6 dyum Liquid Retina' }
      ],
      options: [
        { name: 'Color', values: ['Midnight', 'Space Gray'] }
      ],
      variants: [
        { inStock: true, attributes: { Color: 'Midnight' } },
        { inStock: true, attributes: { Color: 'Space Gray' } }
      ]
    },
    // 12. Lenovo IdeaPad 3
    {
      categoryName: 'Noutbuklar va Kompyuterlar',
      title: 'Lenovo IdeaPad 3',
      price: 5200000,
      discount_price: 0,
      cost_price: 4200000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 110,
      attributes: { Brand: 'Lenovo' },
      text: 'O\'qish va kundalik ofis ishlari uchun qulay noutbuk.',
      characteristics: [
        { key: 'Ekran', value: '15.6 dyum Full HD' }
      ],
      options: [
        { name: 'Color', values: ['Grey', 'Blue'] }
      ],
      variants: [
        { inStock: true, attributes: { Color: 'Grey' } },
        { inStock: true, attributes: { Color: 'Blue' } }
      ]
    },
    // 13. Apple AirPods 3
    {
      categoryName: 'Aksessuarlar va Quloqchinlar',
      title: 'Apple AirPods 3',
      price: 2400000,
      discount_price: 2200000,
      cost_price: 1800000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 140,
      attributes: { Brand: 'Apple' },
      text: 'Spatial Audio texnologiyasiga ega simsiz original quloqchinlar.',
      characteristics: [
        { key: 'Suvdan himoya', value: 'IPX4' }
      ],
      options: [
        { name: 'Charging Case', values: ['MagSafe', 'Lightning'] }
      ],
      variants: [
        { inStock: true, attributes: { 'Charging Case': 'MagSafe' } },
        { inStock: true, attributes: { 'Charging Case': 'Lightning' } }
      ]
    },
    // 14. JBL Charge 5
    {
      categoryName: 'Aksessuarlar va Quloqchinlar',
      title: 'JBL Charge 5',
      price: 1800000,
      discount_price: 0,
      cost_price: 1400000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 98,
      attributes: { Brand: 'JBL' },
      text: 'Kuchli bas va chang-suvdan himoyaga ega portativ kolonka.',
      characteristics: [
        { key: 'Suvdan himoya', value: 'IP67' }
      ],
      options: [
        { name: 'Color', values: ['Black', 'Blue', 'Red'] }
      ],
      variants: [
        { inStock: true, attributes: { Color: 'Black' } },
        { inStock: true, attributes: { Color: 'Blue' } },
        { inStock: true, attributes: { Color: 'Red' } }
      ]
    },
    // 15. Artel Konditsioner 12
    {
      categoryName: 'Maishiy Texnika',
      title: 'Artel Konditsioner 12',
      price: 4500000,
      discount_price: 0,
      cost_price: 3600000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 75,
      attributes: { Brand: 'Artel' },
      text: '35 kv.m gacha bo\'lgan xonalarni sovutish va isitish uchun mos konditsioner.',
      characteristics: [
        { key: 'Maydon', value: '35 kv.m' }
      ],
      options: [
        { name: 'Color', values: ['White', 'Silver'] }
      ],
      variants: [
        { inStock: true, attributes: { Color: 'White' } },
        { inStock: true, attributes: { Color: 'Silver' } }
      ]
    },
    // 16. Samsung Galaxy Watch 6
    {
      categoryName: 'Smart Soatlar',
      title: 'Samsung Galaxy Watch 6',
      price: 3900000,
      discount_price: 3500000,
      cost_price: 3100000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 135,
      attributes: { Brand: 'Samsung' },
      text: 'Sog\'liqni va uyquni monitoring qiluvchi zamonaviy aqlli soat.',
      characteristics: [
        { key: 'Ekran', value: 'Super AMOLED' }
      ],
      options: [
        { name: 'Color', values: ['Graphite', 'Silver'] }
      ],
      variants: [
        { inStock: true, attributes: { Color: 'Graphite' } },
        { inStock: true, attributes: { Color: 'Silver' } }
      ]
    },

    // ==========================================
    // CASE 3: Single General Price / No Variants (8 products)
    // ==========================================
    // 17. Honor X9b
    {
      categoryName: 'Smartfonlar va Telefonlar',
      title: 'Honor X9b',
      price: 3800000,
      discount_price: 0,
      cost_price: 3000000,
      hasVariantPricing: false,
      inStock: false,
      viewsCount: 95,
      attributes: { Brand: 'Honor' },
      text: 'Zarbalarga o\'ta chidamli ekran va chiroyli dizaynga ega smartfon.',
      characteristics: [
        { key: 'Ekran', value: '6.78 dyum AMOLED 120Hz' }
      ],
      options: [],
      variants: []
    },
    // 18. Xiaomi Mi 20W Powerbank
    {
      categoryName: 'Aksessuarlar va Quloqchinlar',
      title: 'Xiaomi Mi 20W Powerbank',
      price: 350000,
      discount_price: 320000,
      cost_price: 250000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 210,
      attributes: { Brand: 'Xiaomi' },
      text: 'Telefoningizni tezkor quvvatlovchi ixcham tashqi akkumulyator.',
      characteristics: [
        { key: 'Sig\'imi', value: '10000 mA/soat' }
      ],
      options: [],
      variants: []
    },
    // 19. Samsung Kir yuvish mashinasi
    {
      categoryName: 'Maishiy Texnika',
      title: 'Samsung Kir yuvish mashinasi',
      price: 6800000,
      discount_price: 6400000,
      cost_price: 5500000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 84,
      attributes: { Brand: 'Samsung' },
      text: 'EcoBubble va bug\' bilan yuvish funksiyasiga ega kir yuvish mashinasi.',
      characteristics: [
        { key: 'Sig\'imi', value: '8 kg' }
      ],
      options: [],
      variants: []
    },
    // 20. Redmi Watch 4
    {
      categoryName: 'Smart Soatlar',
      title: 'Redmi Watch 4',
      price: 1100000,
      discount_price: 990000,
      cost_price: 850000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 165,
      attributes: { Brand: 'Xiaomi' },
      text: 'Katta ekran va uzoq vaqt ishlovchi akkumulyatorga ega smart soat.',
      characteristics: [
        { key: 'Ekran', value: '1.97 dyum AMOLED' }
      ],
      options: [],
      variants: []
    },
    // 21. Xiaomi Mi Router 4C
    {
      categoryName: 'Aksessuarlar va Quloqchinlar',
      title: 'Xiaomi Mi Router 4C',
      price: 250000,
      discount_price: 0,
      cost_price: 180000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 92,
      attributes: { Brand: 'Xiaomi' },
      text: 'Yuqori tezlik va barqaror ulanish ta\'minlovchi Wi-Fi router.',
      characteristics: [
        { key: 'Tezlik', value: '300 Mbps gacha' }
      ],
      options: [],
      variants: []
    },
    // 22. JBL Go 3
    {
      categoryName: 'Aksessuarlar va Quloqchinlar',
      title: 'JBL Go 3',
      price: 450000,
      discount_price: 390000,
      cost_price: 300000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 145,
      attributes: { Brand: 'JBL' },
      text: 'Ixcham va o\'ta baland basga ega bo\'lgan suv o\'tkazmaydigan kolonka.',
      characteristics: [
        { key: 'Suvdan himoya', value: 'IP67' }
      ],
      options: [],
      variants: []
    },
    // 23. Apple 20W USB-C Power Adapter
    {
      categoryName: 'Aksessuarlar va Quloqchinlar',
      title: 'Apple 20W USB-C Power Adapter',
      price: 300000,
      discount_price: 280000,
      cost_price: 210000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 185,
      attributes: { Brand: 'Apple' },
      text: 'iPhone va iPad uchun moslashtirilgan original tezkor quvvatlagich.',
      characteristics: [
        { key: 'Quvvati', value: '20W' }
      ],
      options: [],
      variants: []
    },
    // 24. Samsung 25W Fast Charger
    {
      categoryName: 'Aksessuarlar va Quloqchinlar',
      title: 'Samsung 25W Fast Charger',
      price: 280000,
      discount_price: 0,
      cost_price: 190000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 75,
      attributes: { Brand: 'Samsung' },
      text: 'Samsung qurilmalari uchun Type-C portli original tezkor quvvatlagich.',
      characteristics: [
        { key: 'Quvvati', value: '25W' }
      ],
      options: [],
      variants: []
    }
  ];

  console.log('Fetching files for matching...');
  const allFiles = await FileModel.find().lean();

  console.log('Seeding products...');
  for (const prod of productsData) {
    const matchingCat = createdCategories.find(c => c.name === prod.categoryName);
    if (!matchingCat) {
      console.warn(`Category "${prod.categoryName}" not found. Skipping product "${prod.title}"`);
      continue;
    }

    let matchedFile: any = null;
    const title = prod.title;

    if (title === 'iPhone 15 Pro Max') {
      matchedFile = allFiles.find(f => f.name.includes('iphone_15_pro_max'));
    } else if (title === 'iPhone 15') {
      matchedFile = allFiles.find(f => f.name.includes('iphone_15_') && !f.name.includes('pro_max'));
    } else if (title === 'Samsung Kir yuvish mashinasi') {
      matchedFile = allFiles.find(f => f.name.includes('samsung_washing'));
    } else if (title === 'LG Muzlatgich Smart') {
      matchedFile = allFiles.find(f => f.name.includes('lg_refrigerator'));
    } else if (title === 'Sony WH-1000XM5') {
      matchedFile = allFiles.find(f => f.name.includes('sony_wh1000') || f.name.includes('sony'));
    } else {
      // General fuzzy matching
      const words = title.toLowerCase().split(/\s+/).map(w => w.replace(/[^a-z0-9]/g, ''));
      let bestMatch: any = null;
      let maxScore = 0;
      for (const file of allFiles) {
        const fileNameLower = file.name.toLowerCase();
        let score = 0;
        for (const word of words) {
          if (word.length > 1 && fileNameLower.includes(word)) {
            score++;
          }
        }
        if (score > maxScore) {
          maxScore = score;
          bestMatch = file;
        }
      }
      if (maxScore > 0) {
        matchedFile = bestMatch;
      }
    }

    const imageIds = matchedFile ? [new mongoose.Types.ObjectId(matchedFile._id)] : [];

    await Product.create({
      tenantId: new mongoose.Types.ObjectId(TENANT_ID),
      categoryId: matchingCat._id,
      title: prod.title,
      price: prod.price,
      discount_price: (prod as any).discount_price || 0,
      cost_price: (prod as any).cost_price || 0,
      hasVariantPricing: (prod as any).hasVariantPricing || false,
      inStock: (prod as any).inStock !== false,
      viewsCount: (prod as any).viewsCount || 0,
      attributes: prod.attributes,
      text: (prod as any).text,
      characteristics: (prod as any).characteristics,
      options: (prod as any).options || [],
      variants: (prod as any).variants || [],
      imageIds
    });
    console.log(`Product created: "${prod.title}" (Linked image: ${matchedFile ? matchedFile.name : 'none'})`);
  }

  console.log('\nDatabase seeding completed successfully for tenant ' + TENANT_ID + '!');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed process failed with error:', err);
  process.exit(1);
});
