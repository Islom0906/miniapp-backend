module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    // Add default design fields to all tenants that do not have them yet
    await db.collection('tenants').updateMany(
      {
        $or: [
          { modes: { $exists: false } },
          { lightHex: { $exists: false } },
          { darkHex: { $exists: false } },
          { navbars: { $exists: false } },
          { cards: { $exists: false } },
          { catalogs: { $exists: false } }
        ]
      },
      {
        $set: {
          modes: 'light',
          lightHex: '#0071e3',
          darkHex: '#0a84ff',
          navbars: 'liquid',
          cards: 'classic',
          catalogs: 'ribbon'
        }
      }
    );
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    // Remove design fields (reverting the up migration)
    await db.collection('tenants').updateMany(
      {},
      {
        $unset: {
          modes: "",
          lightHex: "",
          darkHex: "",
          navbars: "",
          cards: "",
          catalogs: ""
        }
      }
    );
  }
};
