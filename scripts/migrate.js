const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

const uri = 'mongodb+srv://uddinsytrader_db_user:0GxbIrwTM8S5qTXW@cluster0.cbwf3s0.mongodb.net/?appName=Cluster0';
const dbName = 'uddinsy_trader';

async function migrate() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    console.log('Connected to MongoDB Atlas');
    const db = client.db(dbName);

    // Read local data
    const dbPath = path.join(__dirname, '..', 'data', 'db.json');
    const credPath = path.join(__dirname, '..', 'data', 'admin-credentials.json');

    if (fs.existsSync(dbPath)) {
      const dbData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
      
      for (const [collectionName, data] of Object.entries(dbData)) {
        if (Array.isArray(data) && data.length > 0) {
          const col = db.collection(collectionName);
          await col.deleteMany({}); // clear existing
          await col.insertMany(data);
          console.log(`Migrated ${data.length} items to ${collectionName}`);
        } else if (typeof data === 'object' && !Array.isArray(data)) {
          // e.g. settings or single object
          if (collectionName === 'paymentSettings') {
            const col = db.collection('settings');
            await col.updateOne({ type: 'payment' }, { $set: { ...data, type: 'payment' } }, { upsert: true });
            console.log(`Migrated paymentSettings to settings collection`);
          }
        }
      }
    }

    if (fs.existsSync(credPath)) {
      const credData = JSON.parse(fs.readFileSync(credPath, 'utf8'));
      const col = db.collection('admin');
      await col.deleteMany({});
      await col.insertOne(credData);
      console.log('Migrated admin credentials');
    }

    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await client.close();
  }
}

migrate();
