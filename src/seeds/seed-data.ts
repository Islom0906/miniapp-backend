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
    // 1. Smartfonlar va Telefonlar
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
        { key: 'Og\'irligi', value: '221g' },
        { key: 'Batareya', value: '4441 mA/soat' }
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
    {
      categoryName: 'Smartfonlar va Telefonlar',
      title: 'iPhone 15',
      price: 11200000,
      discount_price: 10500000,
      cost_price: 9000000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 120,
      attributes: { Brand: 'Apple', Memory: '128GB', Color: 'Blue' },
      text: 'Zamonaviy dizayn va dinamik orolchali (Dynamic Island) smartfon.',
      characteristics: [
        { key: 'Ekran', value: '6.1 dyum OLED' },
        { key: 'Og\'irligi', value: '171g' },
        { key: 'Kamera', value: '48MP + 12MP' }
      ],
      options: [
        { name: 'Color', values: ['Blue', 'Black'] }
      ],
      variants: [
        { inStock: true, attributes: { Color: 'Blue' } },
        { inStock: true, attributes: { Color: 'Black' } }
      ]
    },
    {
      categoryName: 'Smartfonlar va Telefonlar',
      title: 'Samsung Galaxy S24 Ultra',
      price: 14800000,
      discount_price: 13900000,
      cost_price: 12000000,
      hasVariantPricing: true,
      inStock: true,
      viewsCount: 189,
      attributes: { Brand: 'Samsung', Memory: '512GB', Color: 'Black' },
      text: 'AI imkoniyatlari va 200MP kameraga ega bo\'lgan Samsung flagmani.',
      characteristics: [
        { key: 'Ekran', value: '6.8 dyum Dynamic AMOLED' },
        { key: 'Protsessor', value: 'Snapdragon 8 Gen 3' },
        { key: 'Og\'irligi', value: '232g' }
      ],
      options: [
        { name: 'Color', values: ['Black', 'Gray'] }
      ],
      variants: [
        { price: 14800000, discount_price: 13900000, cost_price: 12000000, inStock: true, attributes: { Color: 'Black' } },
        { price: 15500000, discount_price: 14600000, cost_price: 12800000, inStock: true, attributes: { Color: 'Gray' } }
      ]
    },
    {
      categoryName: 'Smartfonlar va Telefonlar',
      title: 'Redmi Note 13 Pro',
      price: 3600000,
      discount_price: 0,
      cost_price: 3000000,
      hasVariantPricing: false,
      inStock: true,
      viewsCount: 88,
      attributes: { Brand: 'Xiaomi', Memory: '256GB', Color: 'Black' },
      text: 'Hamyonbop narxda yuqori sifatli kamera va tezkor quvvatlash.',
      characteristics: [
        { key: 'Ekran', value: '6.67 dyum AMOLED' },
        { key: 'Kamera', value: '200MP' },
        { key: 'Batareya', value: '5000 mA/soat' }
      ],
      options: [
        { name: 'Color', values: ['Black', 'Blue'] }
      ],
      variants: [
        { inStock: true, attributes: { Color: 'Black' } },
        { inStock: true, attributes: { Color: 'Blue' } }
      ]
    },
    {
      categoryName: 'Smartfonlar va Telefonlar',
      title: 'Honor X9b',
      price: 3800000,
      inStock: false, // Out of stock to test this field
      viewsCount: 95,
      attributes: { Brand: 'Honor', Memory: '256GB', Color: 'Gold' },
      text: 'Zarbalarga o\'ta chidamli ekran va chiroyli dizaynga ega smartfon.',
      characteristics: [
        { key: 'Ekran', value: '6.78 dyum AMOLED 120Hz' },
        { key: 'Batareya', value: '5800 mA/soat' },
        { key: 'Protsessor', value: 'Snapdragon 6 Gen 1' }
      ]
    },

    // 2. Noutbuklar va Kompyuterlar
    {
      categoryName: 'Noutbuklar va Kompyuterlar',
      title: 'MacBook Air M2',
      price: 13500000,
      attributes: { Brand: 'Apple', RAM: '8GB', CPU: 'Apple M2' },
      text: 'Yupqa, yengil va o\'ta samarador Apple noutbuki.',
      characteristics: [
        { key: 'Ekran', value: '13.6 dyum Liquid Retina' },
        { key: 'Xotira', value: '256GB SSD' },
        { key: 'Vazni', value: '1.24 kg' }
      ]
    },
    {
      categoryName: 'Noutbuklar va Kompyuterlar',
      title: 'MacBook Pro M3',
      price: 24000000,
      attributes: { Brand: 'Apple', RAM: '16GB', CPU: 'Apple M3' },
      text: 'Professional vazifalar uchun mo\'ljallangan yuqori unumdorlikdagi noutbuk.',
      characteristics: [
        { key: 'Ekran', value: '14.2 dyum Liquid Retina XDR' },
        { key: 'Xotira', value: '512GB SSD' },
        { key: 'Vazni', value: '1.55 kg' }
      ]
    },
    {
      categoryName: 'Noutbuklar va Kompyuterlar',
      title: 'HP Victus 15',
      price: 9800000,
      attributes: { Brand: 'HP', RAM: '16GB', CPU: 'Intel i7' },
      text: 'Hamyonbop va kuchli o\'yinbop (gaming) noutbuki.',
      characteristics: [
        { key: 'Ekran', value: '15.6 dyum Full HD 144Hz' },
        { key: 'Video karta', value: 'NVIDIA RTX 3050' },
        { key: 'Xotira', value: '512GB SSD' }
      ]
    },
    {
      categoryName: 'Noutbuklar va Kompyuterlar',
      title: 'Lenovo IdeaPad 3',
      price: 5200000,
      attributes: { Brand: 'Lenovo', RAM: '8GB', CPU: 'Intel i5' },
      text: 'O\'qish va kundalik ofis ishlari uchun qulay noutbuk.',
      characteristics: [
        { key: 'Ekran', value: '15.6 dyum Full HD' },
        { key: 'Xotira', value: '512GB SSD' },
        { key: 'Rang', value: 'Grey' }
      ]
    },
    {
      categoryName: 'Noutbuklar va Kompyuterlar',
      title: 'ASUS TUF Gaming A15',
      price: 11500000,
      attributes: { Brand: 'ASUS', RAM: '16GB', CPU: 'Intel i7' },
      text: 'Harbiy standart darajasidagi mustahkamlik va yuqori gaming unumdorligi.',
      characteristics: [
        { key: 'Ekran', value: '15.6 dyum 144Hz' },
        { key: 'Video karta', value: 'RTX 4050' },
        { key: 'Xotira', value: '512GB SSD' }
      ]
    },

    // 3. Aksessuarlar va Quloqchinlar
    {
      categoryName: 'Aksessuarlar va Quloqchinlar',
      title: 'Apple AirPods 3',
      price: 2400000,
      attributes: { Brand: 'Apple', Type: 'Quloqchinlar' },
      text: 'Spatial Audio texnologiyasiga ega simsiz original quloqchinlar.',
      characteristics: [
        { key: 'Ishlash vaqti', value: '6 soatgacha' },
        { key: 'Keys bilan ishlash', value: '30 soatgacha' },
        { key: 'Suvdan himoya', value: 'IPX4' }
      ]
    },
    {
      categoryName: 'Aksessuarlar va Quloqchinlar',
      title: 'Sony WH-1000XM5',
      price: 4900000,
      attributes: { Brand: 'Sony', Type: 'Quloqchinlar' },
      text: 'Bozordagi eng yaxshi shovqinni to\'suvchi (ANC) premium quloqchin.',
      characteristics: [
        { key: 'Shovqinni to\'sish', value: 'Faol (ANC)' },
        { key: 'Ishlash vaqti', value: '30 soatgacha' },
        { key: 'Ulanish', value: 'Bluetooth 5.2' }
      ]
    },
    {
      categoryName: 'Aksessuarlar va Quloqchinlar',
      title: 'JBL Charge 5',
      price: 1800000,
      attributes: { Brand: 'JBL', Type: 'Speaker' },
      text: 'Kuchli bas va chang-suvdan himoyaga ega portativ kolonka.',
      characteristics: [
        { key: 'Quvvati', value: '40W' },
        { key: 'Suvdan himoya', value: 'IP67' },
        { key: 'Ishlash vaqti', value: '20 soatgacha' }
      ]
    },
    {
      categoryName: 'Aksessuarlar va Quloqchinlar',
      title: 'Xiaomi Mi 20W Powerbank',
      price: 350000,
      attributes: { Brand: 'Xiaomi', Type: 'Powerbank' },
      text: 'Telefoningizni tezkor quvvatlovchi ixcham tashqi akkumulyator.',
      characteristics: [
        { key: 'Sig\'imi', value: '10000 mA/soat' },
        { key: 'Quvvati', value: '20W' },
        { key: 'Portlar', value: 'USB-A, USB-C' }
      ]
    },

    // 4. Maishiy Texnika
    {
      categoryName: 'Maishiy Texnika',
      title: 'Artel Konditsioner 12',
      price: 4500000,
      attributes: { Brand: 'Artel', Color: 'White' },
      text: '35 kv.m gacha bo\'lgan xonalarni sovutish va isitish uchun mos konditsioner.',
      characteristics: [
        { key: 'Maydon', value: '35 kv.m' },
        { key: 'Invertor', value: 'Yo\'q' },
        { key: 'Freon turi', value: 'R410A' }
      ]
    },
    {
      categoryName: 'Maishiy Texnika',
      title: 'Samsung Kir yuvish mashinasi',
      price: 6800000,
      attributes: { Brand: 'Samsung', Color: 'Silver' },
      text: 'EcoBubble va bug\' bilan yuvish funksiyasiga ega kir yuvish mashinasi.',
      characteristics: [
        { key: 'Sig\'imi', value: '8 kg' },
        { key: 'Aylanish tezligi', value: '1200 aylanma/daqiqa' },
        { key: 'Dvigatel turi', value: 'Inverter' }
      ]
    },
    {
      categoryName: 'Maishiy Texnika',
      title: 'LG Muzlatgich Smart',
      price: 12500000,
      attributes: { Brand: 'LG', Color: 'Black' },
      text: 'No Frost tizimi va Smart Inverter kompressorga ega zamonaviy muzlatgich.',
      characteristics: [
        { key: 'Hajmi', value: '340 L' },
        { key: 'Eritish tizimi', value: 'No Frost' },
        { key: 'Energiya klassi', value: 'A++' }
      ]
    },

    // 5. Smart Soatlar
    {
      categoryName: 'Smart Soatlar',
      title: 'Apple Watch Series 9',
      price: 5800000,
      attributes: { Brand: 'Apple', Gender: 'Uniseks' },
      text: 'Yangi S9 chipi va Double Tap imo-ishorasi bilan ishlaydigan original aqlli soat.',
      characteristics: [
        { key: 'Ekran', value: 'OLED Retina Always-On' },
        { key: 'Suvga chidamlilik', value: 'WR50 (50 metr)' },
        { key: 'Korpus o\'lchami', value: '45mm' }
      ]
    },
    {
      categoryName: 'Smart Soatlar',
      title: 'Samsung Galaxy Watch 6',
      price: 3900000,
      attributes: { Brand: 'Samsung', Gender: 'Erkaklar uchun' },
      text: 'Sog\'liqni va uyquni monitoring qiluvchi zamonaviy aqlli soat.',
      characteristics: [
        { key: 'Ekran', value: 'Super AMOLED' },
        { key: 'Operatsion tizim', value: 'Wear OS' },
        { key: 'Akkumulyator', value: '425 mA/soat' }
      ]
    },
    {
      categoryName: 'Smart Soatlar',
      title: 'Redmi Watch 4',
      price: 1100000,
      attributes: { Brand: 'Xiaomi', Gender: 'Ayollar uchun' },
      text: 'Katta ekran va uzoq vaqt ishlovchi akkumulyatorga ega smart soat.',
      characteristics: [
        { key: 'Ekran', value: '1.97 dyum AMOLED' },
        { key: 'Ishlash vaqti', value: '20 kungacha' },
        { key: 'GPS', value: 'Mavjud' }
      ]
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
