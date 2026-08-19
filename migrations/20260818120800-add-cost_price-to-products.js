module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    // 1. Asosiy mahsulotlar uchun cost_price: 0 maydonini qo'shish (agar cost_price mavjud bo'lmasa)
    await db.collection('products').updateMany(
      { cost_price: { $exists: false } },
      { $set: { cost_price: 0 } }
    );

    // 2. Variantlar uchun cost_price: 0 maydonini qo'shish (agar variantlar massivi mavjud bo'lsa)
    await db.collection('products').updateMany(
      { variants: { $exists: true, $ne: [] } },
      [
        {
          $set: {
            variants: {
              $map: {
                input: "$variants",
                as: "v",
                in: {
                  $mergeObjects: [
                    "$$v",
                    {
                      cost_price: { $ifNull: ["$$v.cost_price", 0] }
                    }
                  ]
                }
              }
            }
          }
        }
      ]
    );
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    // 1. Asosiy mahsulotlardan cost_price maydonini o'chirish (agar 0 bo'lsa)
    await db.collection('products').updateMany(
      { cost_price: 0 },
      { $unset: { cost_price: "" } }
    );
  }
};
