module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    // Add discount_price: 0 to all products that do not have this field yet
    await db.collection('products').updateMany(
      { discount_price: { $exists: false } },
      { $set: { discount_price: 0 } }
    );
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    // Remove discount_price field from products that have discount_price: 0 (reverting the up migration)
    await db.collection('products').updateMany(
      { discount_price: 0 },
      { $unset: { discount_price: "" } }
    );
  }
};
