"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();
const TENANT_ID = '6a7057832464e01161dbee96';
const CategorySchema = new mongoose_1.default.Schema({
    tenantId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    name: { type: String, required: true },
    filters: [{
            _id: false,
            key: { type: String, required: true },
            values: { type: [String], default: [] }
        }]
}, { timestamps: true });
const FileSchema = new mongoose_1.default.Schema({
    url: { type: String, required: true },
    name: { type: String, required: true },
    storedName: { type: String, required: true },
}, { timestamps: true });
const ProductSchema = new mongoose_1.default.Schema({
    tenantId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    categoryId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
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
    imageIds: [{ type: mongoose_1.default.Schema.Types.ObjectId, ref: 'File', default: [] }]
}, { timestamps: true });
async function seed() {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';
    console.log(`Connecting to MongoDB at: ${uri}`);
    await mongoose_1.default.connect(uri);
    console.log('MongoDB connected successfully.');
    const Category = mongoose_1.default.model('Category', CategorySchema, 'categories');
    const Product = mongoose_1.default.model('Product', ProductSchema, 'products');
    const FileModel = mongoose_1.default.model('File', FileSchema, 'files');
    let iphoneImg = await FileModel.findOne({ url: '/medias/iphone_sale_banner.jpg' });
    let macbookImg = await FileModel.findOne({ url: '/medias/macbook_banner.jpg' });
    let accessoriesImg = await FileModel.findOne({ url: '/medias/accessories_banner.jpg' });
    let appliancesImg = await FileModel.findOne({ url: '/medias/appliances_banner.jpg' });
    if (!iphoneImg)
        iphoneImg = await FileModel.create({ url: '/medias/iphone_sale_banner.jpg', name: 'iphone_sale_banner.jpg', storedName: 'mock-iphone-banner.jpg' });
    if (!macbookImg)
        macbookImg = await FileModel.create({ url: '/medias/macbook_banner.jpg', name: 'macbook_banner.jpg', storedName: 'mock-macbook-banner.jpg' });
    if (!accessoriesImg)
        accessoriesImg = await FileModel.create({ url: '/medias/accessories_banner.jpg', name: 'accessories_banner.jpg', storedName: 'mock-accessories-banner.jpg' });
    if (!appliancesImg)
        appliancesImg = await FileModel.create({ url: '/medias/appliances_banner.jpg', name: 'appliances_banner.jpg', storedName: 'mock-appliances-banner.jpg' });
    console.log(`Clearing existing categories and products for tenant: ${TENANT_ID}`);
    const deletedProducts = await Product.deleteMany({ tenantId: TENANT_ID });
    const deletedCategories = await Category.deleteMany({ tenantId: TENANT_ID });
    console.log(`Deleted ${deletedProducts.deletedCount} products and ${deletedCategories.deletedCount} categories.`);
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
            tenantId: new mongoose_1.default.Types.ObjectId(TENANT_ID),
            name: cat.name,
            filters: cat.filters
        });
        createdCategories.push(newCat);
        console.log(`Category created: "${newCat.name}" (ID: ${newCat._id})`);
    }
    const productsData = [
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
                { key: 'Protsessor', value: 'Apple A17 Pro' },
                { key: 'Batareya', value: '4441 mA/soat' },
                { key: 'Og\'irligi', value: '221g' },
                { key: 'Kamera', value: '48 MP + 12 MP + 12 MP' }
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
                { key: 'Ekran', value: '6.8 dyum Dynamic AMOLED 2X 120Hz' },
                { key: 'Protsessor', value: 'Snapdragon 8 Gen 3' },
                { key: 'Batareya', value: '5000 mA/soat' },
                { key: 'Og\'irligi', value: '232g' },
                { key: 'Kamera', value: '200 MP + 50 MP + 12 MP + 10 MP' }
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
                { key: 'Ekran', value: '14.2 dyum Liquid Retina XDR' },
                { key: 'Protsessor', value: 'Apple M3 (8-core CPU)' },
                { key: 'Xotira', value: '512GB / 1TB SSD' },
                { key: 'Operativ xotira (RAM)', value: '8GB / 16GB' },
                { key: 'Vazni', value: '1.55 kg' }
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
                { key: 'Ekran', value: '15.6 dyum Full HD 144Hz' },
                { key: 'Protsessor', value: 'AMD Ryzen 7 / Intel Core i7' },
                { key: 'Video karta', value: 'NVIDIA RTX 4050 / RTX 4060' },
                { key: 'Xotira', value: '512GB SSD' },
                { key: 'Operativ xotira', value: '16GB / 32GB DDR5' }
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
                { key: 'Ekran', value: 'OLED Retina Always-On' },
                { key: 'Korpus o\'lchami', value: '41mm / 45mm' },
                { key: 'Suvga chidamlilik', value: 'WR50 (50 metrgacha)' },
                { key: 'Aloqa', value: 'GPS / GPS + Cellular' },
                { key: 'Datchiklar', value: 'Pulsometr, SpO2, EKG' }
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
                { key: 'Hajmi', value: '340 L / 400 L' },
                { key: 'Eritish tizimi', value: 'No Frost' },
                { key: 'Energiya klassi', value: 'A++' },
                { key: 'Kompressor turi', value: 'Smart Inverter' },
                { key: 'Olchamlari', value: '186 x 59.5 x 68.2 sm' }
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
                { key: 'Shovqinni to\'sish', value: 'Faol (ANC)' },
                { key: 'Ishlash vaqti', value: '30 soatgacha (ANC yoqilganda)' },
                { key: 'Ulanish', value: 'Bluetooth 5.2, USB Type-C' },
                { key: 'Mikrofonlar soni', value: '8 ta (shovqinni to\'suvchi)' },
                { key: 'Dinamik o\'lchami', value: '30 mm' }
            ],
            options: [
                { name: 'Color', values: ['Black', 'Silver'] }
            ],
            variants: [
                { price: 4900000, discount_price: 4500000, cost_price: 3800000, inStock: true, attributes: { Color: 'Black' } },
                { price: 5100000, discount_price: 4700000, cost_price: 4000000, inStock: true, attributes: { Color: 'Silver' } }
            ]
        },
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
                { key: 'Ekran', value: '15.6 dyum Full HD 144Hz' },
                { key: 'Protsessor', value: 'Intel Core i7-13700H' },
                { key: 'Video karta', value: 'NVIDIA RTX 3050' },
                { key: 'Xotira', value: '512GB / 1TB SSD' },
                { key: 'Vazni', value: '2.29 kg' }
            ],
            options: [
                { name: 'Storage', values: ['512GB', '1TB'] }
            ],
            variants: [
                { price: 9800000, discount_price: 9300000, cost_price: 8000000, inStock: true, attributes: { Storage: '512GB' } },
                { price: 10800000, discount_price: 10200000, cost_price: 8800000, inStock: true, attributes: { Storage: '1TB' } }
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
            attributes: { Brand: 'Apple' },
            text: 'Zamonaviy dizayn va dinamik orolchali (Dynamic Island) smartfon.',
            characteristics: [
                { key: 'Ekran', value: '6.1 dyum Super Retina XDR OLED' },
                { key: 'Protsessor', value: 'Apple A16 Bionic' },
                { key: 'Batareya', value: '3349 mA/soat' },
                { key: 'Kamera', value: '48 MP + 12 MP' },
                { key: 'Vazni', value: '171g' }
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
                { key: 'Ekran', value: '6.67 dyum AMOLED 120Hz' },
                { key: 'Protsessor', value: 'MediaTek Helio G99 Ultra' },
                { key: 'Batareya', value: '5000 mA/soat (67W tezkor)' },
                { key: 'Kamera', value: '200 MP + 8 MP + 2 MP' },
                { key: 'Og\'irligi', value: '188g' }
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
                { key: 'Ekran', value: '13.6 dyum Liquid Retina' },
                { key: 'Protsessor', value: 'Apple M2 (8-core CPU)' },
                { key: 'Xotira', value: '256GB SSD' },
                { key: 'Vazni', value: '1.24 kg' },
                { key: 'Ishlash vaqti', value: '18 soatgacha batareya quvvati' }
            ],
            options: [
                { name: 'Color', values: ['Midnight', 'Space Gray'] }
            ],
            variants: [
                { inStock: true, attributes: { Color: 'Midnight' } },
                { inStock: true, attributes: { Color: 'Space Gray' } }
            ]
        },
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
                { key: 'Ekran', value: '15.6 dyum Full HD IPS' },
                { key: 'Protsessor', value: 'Intel Core i5-1135G7' },
                { key: 'Operativ xotira', value: '8GB DDR4' },
                { key: 'Xotira', value: '512GB SSD' },
                { key: 'Vazni', value: '1.65 kg' }
            ],
            options: [
                { name: 'Color', values: ['Grey', 'Blue'] }
            ],
            variants: [
                { inStock: true, attributes: { Color: 'Grey' } },
                { inStock: true, attributes: { Color: 'Blue' } }
            ]
        },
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
                { key: 'Ishlash vaqti', value: '6 soatgacha (keys bilan 30 soat)' },
                { key: 'Suvdan himoya', value: 'IPX4 (ter va yomg\'ir)' },
                { key: 'Mikrofonlar', value: 'Ikkita yo\'naltirilgan mikrofon' },
                { key: 'Zaryadlash turi', value: 'MagSafe / Lightning simsiz keys' },
                { key: 'Datchiklar', value: 'Terini aniqlash datchigi' }
            ],
            options: [
                { name: 'Charging Case', values: ['MagSafe', 'Lightning'] }
            ],
            variants: [
                { inStock: true, attributes: { 'Charging Case': 'MagSafe' } },
                { inStock: true, attributes: { 'Charging Case': 'Lightning' } }
            ]
        },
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
                { key: 'Quvvati', value: '40 W RMS' },
                { key: 'Batareya sig\'imi', value: '7500 mA/soat' },
                { key: 'Ishlash vaqti', value: '20 soatgacha' },
                { key: 'Himoya klassi', value: 'IP67 (suv va chang)' },
                { key: 'Powerbank funksiyasi', value: 'Mavjud (USB-A chiqishi)' }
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
                { key: 'Maydon', value: '35 kv.m gacha' },
                { key: 'Sovutish quvvati', value: '12000 BTU' },
                { key: 'Isitish quvvati', value: '12500 BTU' },
                { key: 'Freon turi', value: 'R410A' },
                { key: 'Kompressor', value: 'GMCC (Toshiba)' }
            ],
            options: [
                { name: 'Color', values: ['White', 'Silver'] }
            ],
            variants: [
                { inStock: true, attributes: { Color: 'White' } },
                { inStock: true, attributes: { Color: 'Silver' } }
            ]
        },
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
                { key: 'Ekran', value: 'Super AMOLED (Always-on)' },
                { key: 'Operatsion tizim', value: 'Wear OS (Powered by Samsung)' },
                { key: 'Batareya', value: '425 mA/soat' },
                { key: 'Himoya klassi', value: 'IP68 / 5ATM' },
                { key: 'Datchiklar', value: 'BIA tana tarkibi analizi, EKG, uyqu' }
            ],
            options: [
                { name: 'Color', values: ['Graphite', 'Silver'] }
            ],
            variants: [
                { inStock: true, attributes: { Color: 'Graphite' } },
                { inStock: true, attributes: { Color: 'Silver' } }
            ]
        },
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
                { key: 'Ekran', value: '6.78 dyum AMOLED 1.5K 120Hz' },
                { key: 'Batareya', value: '5800 mA/soat (35W tezkor)' },
                { key: 'Protsessor', value: 'Snapdragon 6 Gen 1' },
                { key: 'Xotira', value: '256GB SSD / 12GB RAM' },
                { key: 'Kamera', value: '108 MP + 5 MP + 2 MP' }
            ],
            options: [],
            variants: []
        },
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
                { key: 'Sig\'imi', value: '10000 mA/soat (37Wh)' },
                { key: 'Kirish portlari', value: 'USB-C (22.5W tezkor)' },
                { key: 'Chiqish portlari', value: 'USB-A (x2), USB-C (x1)' },
                { key: 'Quvvati', value: '20W max' },
                { key: 'Himoya', value: '9 bosqichli qisqa tutashuvdan himoya' }
            ],
            options: [],
            variants: []
        },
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
                { key: 'Sig\'imi', value: '8 kg' },
                { key: 'Aylanish tezligi', value: '1200 aylanma/daqiqa' },
                { key: 'Dvigatel turi', value: 'Inverter (10 yil kafolat)' },
                { key: 'Texnologiya', value: 'EcoBubble (chuqur tozalash)' },
                { key: 'Bug\' funksiyasi', value: 'Mavjud (gigienik tozalash)' }
            ],
            options: [],
            variants: []
        },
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
                { key: 'Ekran', value: '1.97 dyum AMOLED 60Hz' },
                { key: 'Ishlash vaqti', value: '20 kungacha (oddiy rejimda)' },
                { key: 'Aloqa', value: 'Bluetooth 5.3 (qo\'ng\'iroqlar)' },
                { key: 'Navigatsiya', value: 'Ichki GPS datchik' },
                { key: 'Himoya', value: '5ATM (50 metrgacha suv o\'tkazmaydi)' }
            ],
            options: [],
            variants: []
        },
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
                { key: 'Chastotasi', value: '2.4 GHz' },
                { key: 'Antennalar soni', value: '4 ta tashqi antenna' },
                { key: 'RAM', value: '64MB DDR2' },
                { key: 'Maksimal tezlik', value: '300 Mbps gacha' },
                { key: 'Ulanishlar soni', value: '64 tagacha ulanadigan qurilmalar' }
            ],
            options: [],
            variants: []
        },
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
                { key: 'Quvvati', value: '4.2 W RMS' },
                { key: 'Ishlash vaqti', value: '5 soatgacha' },
                { key: 'Suvdan himoya', value: 'IP67' },
                { key: 'Ulanish', value: 'Bluetooth 5.1' },
                { key: 'Olchamlari', value: '8.75 x 7.5 x 4.13 sm' }
            ],
            options: [],
            variants: []
        },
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
                { key: 'Kirish kuchlanishi', value: '100-240V' },
                { key: 'Chiqish quvvati', value: '20W max' },
                { key: 'Port turi', value: 'USB-C' },
                { key: 'Tezkor quvvatlash protokoli', value: 'Power Delivery (PD)' },
                { key: 'Mos keluvchi qurilmalar', value: 'iPhone 8 va undan keyingi modellar' }
            ],
            options: [],
            variants: []
        },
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
                { key: 'Kirish', value: '100-240V' },
                { key: 'Chiqish quvvati', value: '25W max' },
                { key: 'Port', value: 'USB Type-C' },
                { key: 'Tezkor quvvatlash texnologiyasi', value: 'Super Fast Charging (PD 3.0 PPS)' },
                { key: 'Mos keluvchi qurilmalar', value: 'Galaxy S seriyasi va boshqa Type-C' }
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
        let matchedFile = null;
        const title = prod.title;
        if (title === 'iPhone 15 Pro Max') {
            matchedFile = allFiles.find(f => f.name.includes('iphone_15_pro_max'));
        }
        else if (title === 'iPhone 15') {
            matchedFile = allFiles.find(f => f.name.includes('iphone_15_') && !f.name.includes('pro_max'));
        }
        else if (title === 'Samsung Kir yuvish mashinasi') {
            matchedFile = allFiles.find(f => f.name.includes('samsung_washing'));
        }
        else if (title === 'LG Muzlatgich Smart') {
            matchedFile = allFiles.find(f => f.name.includes('lg_refrigerator'));
        }
        else if (title === 'Sony WH-1000XM5') {
            matchedFile = allFiles.find(f => f.name.includes('sony_wh1000') || f.name.includes('sony'));
        }
        else {
            const words = title.toLowerCase().split(/\s+/).map(w => w.replace(/[^a-z0-9]/g, ''));
            let bestMatch = null;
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
        const imageIds = matchedFile ? [new mongoose_1.default.Types.ObjectId(matchedFile._id)] : [];
        await Product.create({
            tenantId: new mongoose_1.default.Types.ObjectId(TENANT_ID),
            categoryId: matchingCat._id,
            title: prod.title,
            price: prod.price,
            discount_price: prod.discount_price || 0,
            cost_price: prod.cost_price || 0,
            hasVariantPricing: prod.hasVariantPricing || false,
            inStock: prod.inStock !== false,
            viewsCount: prod.viewsCount || 0,
            attributes: prod.attributes,
            text: prod.text,
            characteristics: prod.characteristics,
            options: prod.options || [],
            variants: prod.variants || [],
            imageIds
        });
        console.log(`Product created: "${prod.title}" (Linked image: ${matchedFile ? matchedFile.name : 'none'})`);
    }
    console.log('\nDatabase seeding completed successfully for tenant ' + TENANT_ID + '!');
    await mongoose_1.default.disconnect();
}
seed().catch(err => {
    console.error('Seed process failed with error:', err);
    process.exit(1);
});
//# sourceMappingURL=seed-data.js.map