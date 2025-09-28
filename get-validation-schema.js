const { MongoClient } = require('mongodb');

const MONGODB_URI = "mongodb+srv://karang:karan003@cluster0.vyavkpz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const MONGODB_DB = "studenttracker";

async function getValidationSchema() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db(MONGODB_DB);
    
    // Get collection info to see the validation schema
    const collections = await db.listCollections({ name: "users" }).toArray();
    console.log('Users collection info:', JSON.stringify(collections[0], null, 2));
    
    // Try to get the validation schema details
    const collStats = await db.command({ collStats: "users" });
    console.log('Collection stats:', JSON.stringify(collStats, null, 2));
    
  } catch (error) {
    console.error('❌ Error getting validation schema:', error);
  } finally {
    await client.close();
  }
}

getValidationSchema();
