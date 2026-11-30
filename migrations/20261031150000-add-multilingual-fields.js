module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    // 1. products: yangi maydonlarni null qilib xavfsiz initsializatsiya qilish
    await db.collection('products').updateMany(
      { title_ru: { $exists: false } },
      {
        $set: {
          title_ru: null,
          title_en: null,
          text_ru: null,
          text_en: null,
        },
      }
    );

    // 2. categories: name_ru va name_en maydonlarini qo'shish
    await db.collection('categories').updateMany(
      { name_ru: { $exists: false } },
      {
        $set: {
          name_ru: null,
          name_en: null,
        },
      }
    );

    // 3. banners: sarlavha va tavsif uchun rus va ingliz maydonlarini qo'shish
    await db.collection('banners').updateMany(
      { title_ru: { $exists: false } },
      {
        $set: {
          title_ru: null,
          title_en: null,
          description_ru: null,
          description_en: null,
        },
      }
    );
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    // 1. products: yangi maydonlarni tozalash
    await db.collection('products').updateMany(
      {},
      {
        $unset: {
          title_ru: '',
          title_en: '',
          text_ru: '',
          text_en: '',
        },
      }
    );

    // 2. categories: yangi maydonlarni tozalash
    await db.collection('categories').updateMany(
      {},
      {
        $unset: {
          name_ru: '',
          name_en: '',
        },
      }
    );

    // 3. banners: yangi maydonlarni tozalash
    await db.collection('banners').updateMany(
      {},
      {
        $unset: {
          title_ru: '',
          title_en: '',
          description_ru: '',
          description_en: '',
        },
      }
    );
  },
};
