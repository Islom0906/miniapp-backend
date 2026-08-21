"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();
const AdvantageSchema = new mongoose_1.default.Schema({
    icon: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'File', default: null },
    title: { type: String, required: true },
    text: { type: String, required: true }
}, { _id: false });
const TenantSchema = new mongoose_1.default.Schema({
    name: String,
    about: { type: String, default: "Bizning do'konimizga xush kelibsiz! Biz mijozlarimizga eng yaxshi xizmatlarni taqdim etamiz." },
    advantages: {
        type: [AdvantageSchema],
        default: [
            {
                icon: null,
                title: "Tezkor yetkazib berish",
                text: "Buyurtmangizni tez fursatlarda manzilingizga yetkazib beramiz."
            },
            {
                icon: null,
                title: "Hamyonbop narxlar",
                text: "Bizda sifatli mahsulotlar hamisha hamyonbop narxda."
            },
            {
                icon: null,
                title: "Sifat kafolati",
                text: "Har bir sotilgan mahsulotimiz sifatiga to'liq kafolat beramiz."
            }
        ]
    },
    phone: { type: String, default: "+998901234567" },
    instagram: { type: String, default: "https://instagram.com/miniapp_shop" },
    telegram: { type: String, default: "https://t.me/miniapp_shop" },
    facebook: { type: String, default: "https://facebook.com/miniapp_shop" },
    tiktok: { type: String, default: "https://tiktok.com/@miniapp_shop" },
    youtube: { type: String, default: "https://youtube.com/@miniapp_shop" },
    modes: { type: String, default: 'light' },
    lightHex: { type: String, default: '#0071e3' },
    darkHex: { type: String, default: '#0a84ff' },
    navbars: { type: String, default: 'liquid' },
    cards: { type: String, default: 'classic' },
    catalogs: { type: String, default: 'ribbon' },
    isDeleted: { type: Boolean, default: false }
}, { timestamps: true });
async function run() {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mini-app';
    console.log(`Connecting to MongoDB at: ${uri}`);
    await mongoose_1.default.connect(uri);
    console.log('MongoDB connected.');
    const Tenant = mongoose_1.default.model('Tenant', TenantSchema, 'tenants');
    const defaultAdvantages = [
        {
            icon: null,
            title: "Tezkor yetkazib berish",
            text: "Buyurtmangizni tez fursatlarda manzilingizga yetkazib beramiz."
        },
        {
            icon: null,
            title: "Hamyonbop narxlar",
            text: "Bizda sifatli mahsulotlar hamisha hamyonbop narxda."
        },
        {
            icon: null,
            title: "Sifat kafolati",
            text: "Har bir sotilgan mahsulotimiz sifatiga to'liq kafolat beramiz."
        }
    ];
    const result = await Tenant.updateMany({
        $or: [
            { about: { $exists: false } },
            { about: null },
            { advantages: { $exists: false } },
            { advantages: { $size: 0 } },
            { phone: { $exists: false } },
            { phone: null },
            { instagram: { $exists: false } },
            { instagram: null },
            { telegram: { $exists: false } },
            { telegram: null },
            { facebook: { $exists: false } },
            { facebook: null },
            { tiktok: { $exists: false } },
            { tiktok: null },
            { youtube: { $exists: false } },
            { youtube: null },
            { modes: { $exists: false } },
            { lightHex: { $exists: false } },
            { darkHex: { $exists: false } },
            { navbars: { $exists: false } },
            { cards: { $exists: false } },
            { catalogs: { $exists: false } }
        ]
    }, {
        $set: {
            about: "Bizning do'konimizga xush kelibsiz! Biz mijozlarimizga eng yaxshi xizmatlarni taqdim etamiz.",
            advantages: defaultAdvantages,
            phone: "+998901234567",
            instagram: "https://instagram.com/miniapp_shop",
            telegram: "https://t.me/miniapp_shop",
            facebook: "https://facebook.com/miniapp_shop",
            tiktok: "https://tiktok.com/@miniapp_shop",
            youtube: "https://youtube.com/@miniapp_shop",
            modes: 'light',
            lightHex: '#0071e3',
            darkHex: '#0a84ff',
            navbars: 'liquid',
            cards: 'classic',
            catalogs: 'ribbon'
        }
    });
    console.log(`Updated ${result.modifiedCount} existing tenants with default profile settings.`);
    await mongoose_1.default.disconnect();
}
run().catch(err => {
    console.error(err);
    process.exit(1);
});
//# sourceMappingURL=update-existing-tenants.js.map