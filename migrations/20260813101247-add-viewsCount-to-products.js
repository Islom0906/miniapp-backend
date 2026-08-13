module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    // Add viewsCount: 0 to all products that do not have this field yet
    await db.collection('products').updateMany(
      { viewsCount: { $exists: false } },
      { $set: { viewsCount: 0 } }
    );
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    // Remove viewsCount field from products that have viewsCount: 0 (reverting the up migration)
    await db.collection('products').updateMany(
      { viewsCount: 0 },
      { $unset: { viewsCount: "" } }
    );
  }
};
