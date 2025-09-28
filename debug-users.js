const { MongoClient } = require('mongodb');

const MONGODB_URI = "mongodb+srv://karang:karan003@cluster0.vyavkpz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const MONGODB_DB = "studenttracker";

async function debugUsers() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db(MONGODB_DB);
    
    // Get existing users to see the structure
    const users = await db.collection("users").find({}).toArray();
    console.log('Existing users:', JSON.stringify(users, null, 2));
    
    // Check collection info
    const collections = await db.listCollections().toArray();
    console.log('Collections:', collections);
    
  } catch (error) {
    console.error('Debug failed:', error);
  } finally {
    await client.close();
  }
}

debugUsers();
