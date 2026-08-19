"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();
const CategorySchema = new mongoose_1.default.Schema({
    tenantId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    name: { type: String, required: true },
}, { timestamps: true });
const ClientSchema = new mongoose_1.default.Schema({
    tenantId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    telegramId: { type: Number, default: null },
    phone: { type: String, default: null },
    password: { type: String, default: null },
    fullName: { type: String, default: null },
    address: { type: String, default: null },
    isActive: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false }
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
    rating: { type: Number, default: 0 },
    reviewsCount: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
}, { timestamps: true });
const CommentSchema = new mongoose_1.default.Schema({
    tenantId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    productId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    clientId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Client', required: true, index: true },
    text: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    isApproved: { type: Boolean, default: true, index: true },
    isVerifiedBuyer: { type: Boolean, default: false, index: true },
    imageIds: [{ type: mongoose_1.default.Schema.Types.ObjectId, ref: 'File', default: [] }]
}, { timestamps: true });
const CLIENTS_POOL = [
    { fullName: 'Ali Valiyev', phone: '+998901234567' },
    { fullName: 'Madina Karimova', phone: '+998912345678' },
    { fullName: 'Dilshod Rahimov', phone: '+998933456789' },
    { fullName: 'Olim Rustamov', phone: '+998991234567' },
    { fullName: 'Nigora Axmedova', phone: '+998909876543' },
    { fullName: 'Sardor Sobirov', phone: '+998971112233' },
    { fullName: 'Malika Qodirova', phone: '+998954445566' },
    { fullName: 'Jasur Mavlonov', phone: '+998935557788' },
    { fullName: 'Shaxzoda Alimova', phone: '+998948889900' },
    { fullName: 'Elyor Jo\'rayev', phone: '+998907776655' }
];
const MEDIA_IMAGES = [
    '04c4f28c-29de-4d58-b6e4-c9c9b411942d.jpg',
    '0bd9d39e-b813-4bd2-9557-766df5ae14f3.jpg',
    '12b9070b-a232-452e-a403-b9cec84b558c.jpg',
    '1c738ddf-f7e2-47fe-822f-29265efd3d33.jpg',
    '24bfbbc2-fc42-445f-9cc7-3e50ec50daf8.jpg',
    '24e1e601-ff92-43ec-976f-34548a6c52a2.jpg',
    '252a336a-0eeb-4f87-8a0f-f87501d12586.png',
    '32d84240-692e-4c6d-b0ee-2be9f3fd6607.jpg',
    '3b868902-e2be-4d09-8f28-78e862f4b0b6.jpg',
    '46e6d76f-f8f1-4c74-8901-dc2f685aba0c.jpg',
    '4f2f24a9-a2b7-4412-83a0-b0f51f1229d4.jpg',
    '6847eeb6-31e8-4188-8339-fa86fabb4a7d.jpg',
    '6b4cf304-8cf0-48b2-973b-81be1157d7f3.jpg',
    '6e967f59-27b0-471c-b3bd-50d591094f96.jpg',
    '779885af-cd79-4e32-8cc7-38ac51e81819.jpg',
    '881da648-06f5-4044-b4a0-0390a444334e.jpg',
    '8e728ef7-4c98-4a87-bf48-571e8bc15503.jpg',
    '8ea21468-a278-4cfd-b6d8-ae207b0846d1.jpg',
    'bcc826e1-96e3-4d3d-8b03-2a7ac5205ca2.jpg',
    'e621ffc4-3429-4d26-ba3e-856694adfb44.jpg',
    'f463fa97-ea56-48bc-83a5-d0427fff8874.jpg',
    'f8a152f2-4741-4ac3-b708-b3051f7c3a8b.jpg'
];
const COMMENTS_TEMPLATES = {
    telephones: {
        5: [
            "Telefon daxshat darajada zo'r ekan! Kamerasi juda tiniq, batareyasi ham 2 kunga bemalol yetyapti. Sotuvchiga rahmat.",
            "Juda tez ishlayapti, ekran ranglari ajoyib. Original ekanligi ko'rinib turibdi. Tavsiya qilaman!",
            "Rangi va dizayni menga juda yoqdi. O'zbekistonga yetkazib berish juda tez bo'ldi.",
            "Narxiga arziydi. Xotirasi keng, o'yinlarda umuman qotmaydi. AI funksiyalari ham zo'r ishlayapti.",
            "Flagman smartfon baribir flagman-da, sifati a'lo darajada!"
        ],
        4: [
            "Yaxshi telefon. Narx va sifat mutanosibligi zo'r. Kundalik ishlarimga to'liq javob beryapti.",
            "Kamerasi yaxshi, tezligi ham qoniqarli. Faqat qutida zaryadlash bloki yo'qligi biroz xafa qildi.",
            "Dizayni juda chiroyli, qo'lda qulay turadi. Bir haftadan beri ishlatyapman, hozircha hammasi yaxshi.",
            "O'z narxiga juda yaxshi variant. Ekran va batareya ajoyib."
        ],
        3: [
            "Yaxshi telefon, lekin batareyasi tezroq tugab qolyapti. Oddiyroq foydalanish uchun normal.",
            "Ishlashi yaxshi, lekin komplektda zaryadnik yo'q ekan. Alohida sotib olishga majbur bo'ldim.",
            "Kamerasi o'rtacha, o'yin o'ynaganda biroz qizib ketyapti. Umuman olganda yomon emas.",
            "Narxi uchun normal qurilma. Katta kutishlar bo'lmasligi kerak."
        ],
        2: [
            "Menga unchalik yoqmadi. Protsessori juda sekin ishlar ekan, ilovalar ochilishi qiyin.",
            "Zaryadi juda tez tugaydi, ekran sifati ham pastroq. Boshqa model olganim yaxshi edi.",
            "Tez-tez qotib qolyapti, dasturi yaxshi ishlamaydi. Tavsiya qilmayman."
        ],
        1: [
            "Juda yomon telefon. Ikki kunda ekrani o'chib qoldi, qaytarib berishga harakat qilyapman.",
            "Sifatsiz mahsulot, pulingizga achinaman. Umuman sotib olmang."
        ]
    },
    laptops: {
        5: [
            "Ish uchun sotib oldim. Dasturlash va dizayn ishlari uchun juda qulay va tez. Batareyasi uzoq vaqtga yetadi.",
            "Ekran sifati ajoyib, ko'zni charchatmaydi. Ovozi ham juda baland va toza chiqar ekan.",
            "Og'irligi juda yengil, doimo o'zim bilan olib yurishga juda qulay. Korpus sifati ham a'lo.",
            "Kuchli o'yinlarni ham bemalol ko'taryapti. Sovutish tizimi shovqinsiz va yaxshi ishlaydi.",
            "Kutilganidan ancha yaxshi chiqdi. Klaviatura tugmalari bosilishi juda yumshoq va yoqimli."
        ],
        4: [
            "Kuchli va tezkor noutbuk. Grafik dasturlarda bemalol ishlayapman. Narxiga arziydi.",
            "Sifati juda yaxshi, ekran yorqinligi yetarli. Oddiy ishlarga ham, o'yinlarga ham mos keladi.",
            "Yaxshi noutbuk, zaryadi uzoqqa yetadi. Yagona kamchiligi korpusi tez barmoq izini oladi.",
            "Klaviatura yoritgichi va ekrani juda qulay. Ishlash tezligi tez."
        ],
        3: [
            "Tezligi normal, lekin og'irroq dasturlarni ochganda kuler ovozi eshitilib qolyapti.",
            "Dizayni oddiyroq, lekin ishlashiga gap yo'q. Faqat zaryadi 3-4 soatga yetyapti xolos.",
            "Yaxshi noutbuk, ammo korpusi plastik bo'lgani uchun tez kir bo'ladi.",
            "O'rtacha noutbuk. Narxiga mos, ortiqcha narsa kutish kerak emas."
        ],
        2: [
            "O'yin o'ynaganda juda tez qizib ketyapti va qotishni boshlayapti. Sovutish tizimi zaif ekan.",
            "Operativ xotirasi kamlik qilyapti. Tez-tez qotib qolyapti, ishlash qiyin.",
            "Batareyasi umuman ushlamaydi. 1 soatda o'chib qolyapti. Tavsiya etmayman."
        ],
        1: [
            "Sotib olganimdan keyin uchinchi kuni yoqilmay qoldi. Brak chiqdi. Pulni qaytarishlarini kutyapman.",
            "Juda sekin ishlaydi, hatto brauzerda ham qotyapti. Umuman sotib olmang."
        ]
    },
    accessories: {
        5: [
            "Ovozi daxshat, baslari juda zo'r chiqar ekan! Shovqinni to'sish (ANC) funksiyasi ajoyib ishlayapti.",
            "Zaryadchik juda tez zaryad qilyapti. Qizib ketmaydi, sifati juda yaxshi.",
            "Powerbank judayam ixcham va chiroyli. Telefonni 2-3 marta to'liq zaryad qilishga yetadi.",
            "Quloqqa juda yaxshi o'rnashadi, yugurganda ham tushib ketmayapti. Sifatiga gap yo'q.",
            "Original mahsulot, qadoqlanishi ham juda chiroyli bo'lib keldi. Rahmat!"
        ],
        4: [
            "Yaxshi aksessuar. Kundalik foydalanishga juda qulay, ishlashi stabil.",
            "Ovozi tiniq, Bluetooth orqali tez ulanadi. Narxi biroz qimmatroq, lekin sifatli.",
            "Zaryadlash tezligi juda qoniqarli, dizayni ham ixcham va qulay.",
            "Sifati yaxshi, tavsiya qilaman. O'zbekistonda originalini topish qiyin edi, bu rostdan ham yaxshi chiqdi."
        ],
        3: [
            "Ovozi yaxshi, lekin mikrofoni unchalik tiniq emas, gaplashganda ovoz pastroq boradi.",
            "Powerbank biroz og'ir ekan, lekin zaryadlash tezligi qoniqarli.",
            "Zaryadlash simi biroz qisqaroq, lekin tez zaryadlaydi.",
            "O'rtacha mahsulot. O'z narxiga yarasha xizmat qiladi."
        ],
        2: [
            "Ulanishda muammolar bo'lyapti, tez-tez uzilib qolyapti Bluetooth orqali. Menga ma'qul kelmadi.",
            "Boshida yaxshi ishladi, keyin esa bir tomoni pastroq ovoz chiqaradigan bo'lib qoldi.",
            "Sifati pastroq plastikdan qilingan. Tez sinib ketadiganga o'xshaydi."
        ],
        1: [
            "Bir oydan keyin bitta qulog'i ishlamay qoldi. Sifatsiz ekan. Tavsiya etmayman.",
            "Ishlamaydigan mahsulot keldi. Zaryad olaydi umuman. Qaytarib yubordim."
        ]
    },
    appliances: {
        5: [
            "Uyingiz uchun eng kerakli narsa! Juda jim ishlaydi, elektr energiyasini ham tejaydi.",
            "Konditsioner xonani juda tez sovutyapti, rejimlari juda ko'p ekan. Tavsiya qilaman.",
            "Muzlatgich juda keng va chiroyli dizaynda. Hech qanday hid chiqarmaydi va yaxshi muzlatadi.",
            "Kir yuvish mashinasi kirlarni juda toza yuvadi, rejimlarini tushunish juda oson ekan.",
            "Sifati va kafolati borligi juda yaxshi. Ishtatish ishonchli."
        ],
        4: [
            "Yaxshi texnika. Oila uchun juda qulay va foydali bo'ldi. Sifati qoniqarli.",
            "Samsung/LG texnikasi baribir ishonchli. Ishlashi jim va yaxshi. Rahmat sotuvchiga.",
            "Hamma funksiyalari to'liq ishlayapti, kafolat muddati berilgani ham xursand qildi.",
            "Yaxshi tanlov. O'rnatish ham oson kechdi. Uyimizga juda mos tushdi."
        ],
        3: [
            "Yaxshi ishlayapti, lekin o'rnatish uchun ustalarni alohida chaqirish kerak bo'ldi.",
            "Hajmi oilamiz uchun biroz kichiklik qildi, lekin ishlashiga e'tiroz yo'q.",
            "Biroz shovqinliroq ekan, lekin o'z vazifasini yaxshi bajaradi.",
            "Oddiy texnika, dizayni unchalik zamonaviy emas, lekin ishlaydi."
        ],
        2: [
            "Yetkazib berishganda korpusida ozgina qirilgan jobi bor ekan. Sifat nazorati yaxshi emas.",
            "Juda ko'p tok yer ekan. Elektr to'lovi ko'payib ketdi. Boshqa tejomkorroq model olish kerak edi.",
            "Dasturlarida xatoliklar bor, tez-tez o'chib qolyapti. Sifati yoqmadi."
        ],
        1: [
            "Tez buzilib qoldi, servis xizmati esa juda sekin ishlayapti. Afsusdaman.",
            "Umuman ishlamadi, yoqilganidan keyin tutun chiqib ketdi. Sifatsiz yig'ilgan."
        ]
    },
    watches: {
        5: [
            "Ekran yorqinligi juda yaxshi, quyosh ostida ham bemalol ko'rinadi. Sport rejimlari juda foydali.",
            "Datchiklari puls va uyquni juda aniq o'lchayapti. Telefon bilan tez bog'landi.",
            "Dizayni juda zamonaviy, qo'lda juda chiroyli turadi. Remesoklari ham yumshoq va sifatli.",
            "Batareyasi 2-3 kunga yetadi, zaryadlanishi ham tez. Qo'ng'iroqlarga javob berish juda qulay.",
            "Original aqlli soat, barcha funksiyalari to'liq ishlayapti. Juda mamnunman."
        ],
        4: [
            "Soat juda zo'r. Bildirishnomalar va qo'ng'iroqlar muammosiz kelyapti. Tavsiya etaman.",
            "Yaxshi soat. Qulay va yengil, qo'lda deyarli sezilmaydi. Sportchilar uchun ajoyib.",
            "Ekran sezgirligi yaxshi, dizayni sport va klassik kiyimlarga ham mos keladi.",
            "Narxiga loyiq mahsulot. Ranglari tiniq, interfeysi juda chiroyli."
        ],
        3: [
            "Yaxshi soat, lekin ba'zida telefon bilan aloqa uzilib qolyapti. Dasturini yangilash kerak shekilli.",
            "Funksiyalari ko'p, lekin batareyasi har kuni zaryad qilishni talab qiladi.",
            "Ekrani biroz sezuvchanligi pastroqdek tuyuldi, lekin normal ishlaydi.",
            "O'rtacha smart watch. Faqat vaqt va qadamlarni o'lchashga yaxshi."
        ],
        2: [
            "Remesogi bir haftada uzilib ketdi. Soatning o'zi ham qotib ishlayapti. Menga yoqmadi.",
            "Puls datchigi umuman noto'g'ri o'lchaydi. Sog'liqni kuzatish uchun to'g'ri kelmas ekan.",
            "Batareyasi yarim kunga zo'rg'a yetyapti. Foydasiz soat."
        ],
        1: [
            "Suv o'tkazmaydi deyilgandi, lekin yomg'irda qolgandan keyin ekrani ishlamay qoldi.",
            "Brak mahsulot. Ekranida dog' bor ekan va sensor umuman ishlamayapti. Qaytarib berdim."
        ]
    },
    general: {
        5: [
            "Juda yaxshi mahsulot, sifati a'lo darajada. Tavsiya qilaman barchaga.",
            "Kutilganidan ancha yaxshi chiqdi, juda xursandman. Rahmat sotuvchiga!",
            "Sotuvchi juda tez va ehtiyotkorlik bilan yetkazib berdi. Rahmat!",
            "Ajoyib tanlov bo'lganidan afsuslanmadim, oilamizga juda yoqdi.",
            "Sifati ham, narxi ham juda qulay ekan. Katta rahmat!"
        ],
        4: [
            "Mahsulot sifati juda yaxshi. O'z vazifasini to'liq bajaradi. Tavsiya qilaman.",
            "Yaxshi narsa, sotib olishni tavsiya etaman. Sifati juda yaxshi.",
            "Menga yoqdi. Tez yetkazib berishdi va qadoqlash juda chiroyli bo'lgan.",
            "Kutilganidek sifatli. Hech qanday kamchiligi yo'q."
        ],
        3: [
            "Mahsulot yaxshi, lekin yetkazib berish biroz kechikdi.",
            "O'rtacha sifatda, narxiga yarasha narsa ekan. Kutgandek emas.",
            "Ishlashi normal, lekin ba'zi mayda kamchiliklari bor.",
            "Narx va sifat uyg'unligi o'rtacha. Juda katta umid qilmang."
        ],
        2: [
            "Menga unchalik yoqmadi, sifati unchalik yaxshi emas ekan.",
            "Tavsiya etmayman, narxiga arzimaydigan narsa ekan.",
            "Tezda sifati buzildi. Ishlatishga unchalik yaroqli emas."
        ],
        1: [
            "Juda yomon mahsulot, pulingizga achinasiz. Umuman tavsiya qilmayman.",
            "Sifatsiz va yomon qadoqlangan. Kelganida buzilgan edi."
        ]
    }
};
function getTemplateKey(categoryName) {
    if (!categoryName)
        return 'general';
    const name = categoryName.toLowerCase();
    if (name.includes('telefon') || name.includes('smartfon') || name.includes('phone') || name.includes('mobile')) {
        return 'telephones';
    }
    if (name.includes('noutbuk') || name.includes('kompyuter') || name.includes('laptop') || name.includes('pc')) {
        return 'laptops';
    }
    if (name.includes('aksessuar') || name.includes('quloqchin') || name.includes('accessory') || name.includes('headphone') || name.includes('charger') || name.includes('powerbank')) {
        return 'accessories';
    }
    if (name.includes('maishiy') || name.includes('texnika') || name.includes('appliances') || name.includes('refrigerator') || name.includes('conditioner')) {
        return 'appliances';
    }
    if (name.includes('soat') || name.includes('watch')) {
        return 'watches';
    }
    return 'general';
}
function getRandomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
function getRandomImages(files, maxCount) {
    const count = Math.floor(Math.random() * (maxCount + 1));
    if (count === 0)
        return [];
    const shuffled = [...files].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count).map(f => f._id);
}
async function seedComments() {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';
    console.log(`Connecting to MongoDB at: ${uri}`);
    await mongoose_1.default.connect(uri);
    console.log('MongoDB connected successfully.');
    const Category = (mongoose_1.default.models.Category || mongoose_1.default.model('Category', CategorySchema, 'categories'));
    const Product = (mongoose_1.default.models.Product || mongoose_1.default.model('Product', ProductSchema, 'products'));
    const FileModel = (mongoose_1.default.models.File || mongoose_1.default.model('File', FileSchema, 'files'));
    const Client = (mongoose_1.default.models.Client || mongoose_1.default.model('Client', ClientSchema, 'clients'));
    const Comment = (mongoose_1.default.models.Comment || mongoose_1.default.model('Comment', CommentSchema, 'comments'));
    console.log('Clearing existing comments...');
    const deletedComments = await Comment.deleteMany({});
    console.log(`Deleted ${deletedComments.deletedCount} existing comments.`);
    console.log('Fetching products...');
    const products = await Product.find({ isDeleted: { $ne: true } }).populate('categoryId').exec();
    if (products.length === 0) {
        console.error('No products found in DB! Please run "npm run seed:data" first before seeding comments.');
        await mongoose_1.default.disconnect();
        return;
    }
    console.log(`Found ${products.length} products to seed comments for.`);
    const tenantIds = Array.from(new Set(products.map((p) => p.tenantId.toString())));
    console.log(`Found unique tenants: [${tenantIds.join(', ')}]`);
    console.log('Ensuring clients exist for each tenant...');
    const tenantClientsMap = {};
    for (const tId of tenantIds) {
        const clientsForTenant = [];
        for (const clientPoolData of CLIENTS_POOL) {
            let client = await Client.findOne({
                tenantId: new mongoose_1.default.Types.ObjectId(tId),
                fullName: clientPoolData.fullName
            });
            if (!client) {
                client = await Client.create({
                    tenantId: new mongoose_1.default.Types.ObjectId(tId),
                    fullName: clientPoolData.fullName,
                    phone: clientPoolData.phone,
                    isActive: true,
                    isBlocked: false
                });
                console.log(`Created client "${client.fullName}" for tenant ${tId}`);
            }
            clientsForTenant.push(client);
        }
        tenantClientsMap[tId] = clientsForTenant;
    }
    console.log('Checking and seeding mock files in DB...');
    const seededFiles = [];
    for (const imgName of MEDIA_IMAGES) {
        const url = `/medias/${imgName}`;
        let fileDoc = await FileModel.findOne({ url });
        if (!fileDoc) {
            fileDoc = await FileModel.create({
                url,
                name: imgName,
                storedName: `seeded-${imgName}`
            });
            console.log(`Mock file created in DB: ${url}`);
        }
        seededFiles.push(fileDoc);
    }
    console.log(`Prepared ${seededFiles.length} files for image attachment.`);
    console.log('Seeding comments for each product...');
    let totalCommentsCreated = 0;
    for (const product of products) {
        const tId = product.tenantId.toString();
        const clients = tenantClientsMap[tId];
        if (!clients || clients.length === 0)
            continue;
        const categoryDoc = product.categoryId;
        const categoryName = categoryDoc ? categoryDoc.name : undefined;
        const templateKey = getTemplateKey(categoryName);
        const commentsData = [
            {
                rating: 5,
                isVerifiedBuyer: true,
                attachImages: true,
                isApproved: true
            },
            {
                rating: 4,
                isVerifiedBuyer: false,
                attachImages: false,
                isApproved: true
            },
            {
                rating: 5,
                isVerifiedBuyer: true,
                attachImages: false,
                isApproved: true
            },
            {
                rating: 3,
                isVerifiedBuyer: false,
                attachImages: true,
                isApproved: true
            },
            {
                rating: getRandomItem([1, 2]),
                isVerifiedBuyer: true,
                attachImages: false,
                isApproved: true
            },
            {
                rating: 5,
                isVerifiedBuyer: getRandomItem([true, false]),
                attachImages: getRandomItem([true, false]),
                isApproved: getRandomItem([true, false])
            }
        ];
        const countToCreate = getRandomItem([5, 6]);
        const commentsToCreate = commentsData.slice(0, countToCreate);
        for (let i = 0; i < commentsToCreate.length; i++) {
            const config = commentsToCreate[i];
            const client = getRandomItem(clients);
            const templates = COMMENTS_TEMPLATES[templateKey][config.rating] || COMMENTS_TEMPLATES['general'][config.rating] || COMMENTS_TEMPLATES['general'][5];
            const commentText = getRandomItem(templates);
            const imageIds = config.attachImages ? getRandomImages(seededFiles, 2) : [];
            await Comment.create({
                tenantId: product.tenantId,
                productId: product._id,
                clientId: client._id,
                text: commentText,
                rating: config.rating,
                isApproved: config.isApproved,
                isVerifiedBuyer: config.isVerifiedBuyer,
                imageIds
            });
            totalCommentsCreated++;
        }
        const approvedComments = await Comment.find({
            productId: product._id,
            isApproved: true
        }).exec();
        if (approvedComments.length > 0) {
            const totalRatingSum = approvedComments.reduce((sum, c) => sum + c.rating, 0);
            const averageRating = totalRatingSum / approvedComments.length;
            const roundedRating = Math.round(averageRating * 10) / 10;
            await Product.findByIdAndUpdate(product._id, {
                rating: roundedRating,
                reviewsCount: approvedComments.length
            });
        }
        else {
            await Product.findByIdAndUpdate(product._id, {
                rating: 0,
                reviewsCount: 0
            });
        }
    }
    console.log(`\nSuccessfully seeded ${totalCommentsCreated} comments!`);
    console.log('All product rating averages and review counts have been recalculated.');
    await mongoose_1.default.disconnect();
}
seedComments().catch(err => {
    console.error('Failed to seed comments:', err);
    process.exit(1);
});
//# sourceMappingURL=seed-comments.js.map