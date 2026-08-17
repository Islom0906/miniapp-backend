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
            price: { type: Number, required: true },
            discount_price: { type: Number, required: false },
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
            price: 15400000,
            discount_price: 14500000,
            inStock: true,
            viewsCount: 245,
            attributes: { Brand: 'Apple', Memory: '256GB', Color: 'Silver' },
            text: 'Titan korpusli va A17 Pro chipli flagman smartfon.',
            characteristics: [
                { key: 'Ekran o\'lchami', value: '6.7 dyum' },
                { key: 'Og\'irligi', value: '221g' },
                { key: 'Batareya', value: '4441 mA/soat' }
            ],
            options: [
                { name: 'Color', values: ['Silver', 'Black'] }
            ],
            variants: [
                { price: 15400000, discount_price: 14500000, inStock: true, attributes: { Color: 'Silver' } }
            ]
        },
        {
            categoryName: 'Smartfonlar va Telefonlar',
            title: 'iPhone 15',
            price: 11200000,
            discount_price: 10500000,
            inStock: true,
            viewsCount: 120,
            attributes: { Brand: 'Apple', Memory: '128GB', Color: 'Blue' },
            text: 'Zamonaviy dizayn va dinamik orolchali (Dynamic Island) smartfon.',
            characteristics: [
                { key: 'Ekran', value: '6.1 dyum OLED' },
                { key: 'Og\'irligi', value: '171g' },
                { key: 'Kamera', value: '48MP + 12MP' }
            ]
        },
        {
            categoryName: 'Smartfonlar va Telefonlar',
            title: 'Samsung Galaxy S24 Ultra',
            price: 14800000,
            discount_price: 13900000,
            inStock: true,
            viewsCount: 189,
            attributes: { Brand: 'Samsung', Memory: '512GB', Color: 'Black' },
            text: 'AI imkoniyatlari va 200MP kameraga ega bo\'lgan Samsung flagmani.',
            characteristics: [
                { key: 'Ekran', value: '6.8 dyum Dynamic AMOLED' },
                { key: 'Protsessor', value: 'Snapdragon 8 Gen 3' },
                { key: 'Og\'irligi', value: '232g' }
            ]
        },
        {
            categoryName: 'Smartfonlar va Telefonlar',
            title: 'Redmi Note 13 Pro',
            price: 3600000,
            inStock: true,
            viewsCount: 88,
            attributes: { Brand: 'Xiaomi', Memory: '256GB', Color: 'Black' },
            text: 'Hamyonbop narxda yuqori sifatli kamera va tezkor quvvatlash.',
            characteristics: [
                { key: 'Ekran', value: '6.67 dyum AMOLED' },
                { key: 'Kamera', value: '200MP' },
                { key: 'Batareya', value: '5000 mA/soat' }
            ]
        },
        {
            categoryName: 'Smartfonlar va Telefonlar',
            title: 'Honor X9b',
            price: 3800000,
            inStock: false,
            viewsCount: 95,
            attributes: { Brand: 'Honor', Memory: '256GB', Color: 'Gold' },
            text: 'Zarbalarga o\'ta chidamli ekran va chiroyli dizaynga ega smartfon.',
            characteristics: [
                { key: 'Ekran', value: '6.78 dyum AMOLED 120Hz' },
                { key: 'Batareya', value: '5800 mA/soat' },
                { key: 'Protsessor', value: 'Snapdragon 6 Gen 1' }
            ]
        },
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